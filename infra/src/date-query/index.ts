import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import {
  fetchOvernightWeather,
  recommendDeparture,
  isValidIsoDate,
  shiftIsoDate,
  todayIstIso,
} from '../core/index.js';
import {
  CORRIDORS,
  isValidCorridorId,
  hydrateHorizons,
  buildPublicPayload,
  type StoredHorizonFile,
} from '../shared/corridors.js';

const s3 = new S3Client({});
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const BUCKET = process.env.ARTIFACTS_BUCKET!;
const TABLE = process.env.CACHE_TABLE!;

const EXPOSED_HEADERS = [
  'x-thawline-cache',
  'x-thawline-source',
  'x-thawline-compute-ms',
  'x-thawline-corridor-points',
].join(', ');

const MIN_DAYS_PAST = 85;
const MAX_DAYS_FUTURE = 15;
const CACHE_SCHEMA_VERSION = 2;

function isDateWithinForecastRange(dateIso: string, todayIso: string): boolean {
  const minDate = shiftIsoDate(todayIso, -MIN_DAYS_PAST);
  const maxDate = shiftIsoDate(todayIso, MAX_DAYS_FUTURE);
  return dateIso >= minDate && dateIso <= maxDate;
}

function isFreshV2Payload(raw: string): { valid: boolean; pointCount: number } {
  try {
    const parsed = JSON.parse(raw) as {
      points?: unknown[];
      horizonProfiles?: Record<string, unknown>;
      schemaVersion?: number;
      weather?: { dewPointMinC?: unknown };
    };
    const pointCount = Array.isArray(parsed.points) ? parsed.points.length : 0;
    const hasProfiles =
      Boolean(parsed.horizonProfiles) &&
      typeof parsed.horizonProfiles === 'object' &&
      Object.keys(parsed.horizonProfiles!).length > 0;
    const hasV2Version = parsed.schemaVersion === CACHE_SCHEMA_VERSION;
    return { valid: pointCount > 0 && hasProfiles && hasV2Version, pointCount };
  } catch {
    return { valid: false, pointCount: 0 };
  }
}

function jsonResponse(
  statusCode: number,
  body: string,
  extraHeaders: Record<string, string> = {},
): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Expose-Headers': EXPOSED_HEADERS,
      ...extraHeaders,
    },
    body,
  };
}

export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
  const startedAt = Date.now();
  const corridorId = event.pathParameters?.id?.trim();
  const dateIso = event.queryStringParameters?.date?.trim() ?? todayIstIso();

  if (!corridorId || !isValidCorridorId(corridorId)) {
    return jsonResponse(
      400,
      JSON.stringify({
        error: 'Invalid or missing corridorId',
        allowedCorridors: Object.keys(CORRIDORS),
      }),
    );
  }

  if (!isValidIsoDate(dateIso)) {
    return jsonResponse(
      400,
      JSON.stringify({
        error: 'Invalid date parameter; expected YYYY-MM-DD',
      }),
    );
  }

  const todayIso = todayIstIso();
  if (!isDateWithinForecastRange(dateIso, todayIso)) {
    return jsonResponse(
      400,
      JSON.stringify({
        error: `Date out of forecast range; expected between ${shiftIsoDate(todayIso, -MIN_DAYS_PAST)} and ${shiftIsoDate(todayIso, MAX_DAYS_FUTURE)}`,
      }),
    );
  }

  try {
    // 1. Check DynamoDB cache (automatically bypasses stale v1 items missing schemaVersion=2 / horizonProfiles)
    const cached = await ddb.send(
      new GetCommand({ TableName: TABLE, Key: { corridorId, date: dateIso } }),
    );
    if (cached.Item?.payload && typeof cached.Item.payload === 'string') {
      const check = isFreshV2Payload(cached.Item.payload);
      if (check.valid) {
        const computeMs = Date.now() - startedAt;
        console.log(
          JSON.stringify({
            level: 'INFO',
            service: 'date-query',
            corridorId,
            dateIso,
            cache: 'HIT',
            pointCount: check.pointCount,
            durationMs: computeMs,
          }),
        );
        return jsonResponse(200, cached.Item.payload, {
          'X-ThawLine-Cache': 'HIT',
          'X-ThawLine-Source': 'dynamodb-cache',
          'X-ThawLine-Compute-Ms': String(computeMs),
          'X-ThawLine-Corridor-Points': String(check.pointCount),
        });
      }
      console.log(
        JSON.stringify({
          level: 'INFO',
          service: 'date-query',
          corridorId,
          dateIso,
          cache: 'STALE_V1_REFRESH',
        }),
      );
    }

    // 2. Cache miss -> load static S3 horizon + Open-Meteo
    let obj;
    try {
      obj = await s3.send(
        new GetObjectCommand({ Bucket: BUCKET, Key: `horizons/${corridorId}.json` }),
      );
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NoSuchKey') {
        return jsonResponse(
          404,
          JSON.stringify({ error: `Horizon profile not built for corridor ${corridorId}` }),
        );
      }
      throw err;
    }

    const stored = JSON.parse(await obj.Body!.transformToString()) as StoredHorizonFile;
    const horizons = hydrateHorizons(stored);
    const mid = horizons[Math.floor(horizons.length / 2)]!;

    let weather;
    try {
      weather = await fetchOvernightWeather({ lat: mid.lat, lon: mid.lon }, dateIso);
    } catch (err) {
      console.error(
        JSON.stringify({
          level: 'ERROR',
          service: 'date-query',
          stage: 'open-meteo',
          corridorId,
          dateIso,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
      return jsonResponse(
        502,
        JSON.stringify({ error: 'Upstream weather provider unavailable' }),
      );
    }

    const rec = recommendDeparture(horizons, dateIso, weather, stored.speedKmh);
    const body = JSON.stringify(buildPublicPayload(stored, rec, horizons));

    // 3. Write back to DynamoDB with 24h TTL
    await ddb.send(
      new PutCommand({
        TableName: TABLE,
        Item: {
          corridorId,
          date: dateIso,
          payload: body,
          recommendedDeparture: rec.recommendedDeparture,
          ttl: Math.floor(Date.now() / 1000) + 24 * 3600,
        },
      }),
    );

    const computeMs = Date.now() - startedAt;
    console.log(
      JSON.stringify({
        level: 'INFO',
        service: 'date-query',
        corridorId,
        dateIso,
        cache: 'MISS',
        pointCount: horizons.length,
        bytes: Buffer.byteLength(body),
        durationMs: computeMs,
      }),
    );

    return jsonResponse(200, body, {
      'X-ThawLine-Cache': 'MISS',
      'X-ThawLine-Source': 's3-horizon-compute',
      'X-ThawLine-Compute-Ms': String(computeMs),
      'X-ThawLine-Corridor-Points': String(horizons.length),
    });
  } catch (err) {
    console.error(
      JSON.stringify({
        level: 'ERROR',
        service: 'date-query',
        corridorId,
        dateIso,
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return jsonResponse(500, JSON.stringify({ error: 'Internal server error' }));
  }
};

