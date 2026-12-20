import {
  type LatLon,
  type PointHorizon,
  type DepartureRecommendation,
  formatMinutesAsIst,
} from '../core/index.js';

export const PAYLOAD_SCHEMA_VERSION = 2;

export interface CorridorConfig {
  id: string;
  name: string;
  speedKmh: number;
  waypoints: LatLon[];
  /** Real simplified OpenStreetMap highway geometry (preferred over straight-line waypoint chords). */
  roadPoints?: LatLon[];
}

export const CORRIDORS: Record<string, CorridorConfig> = {
  'manali-atal-tunnel': {
    id: 'manali-atal-tunnel',
    name: 'Manali – Atal Tunnel (South Portal)',
    speedKmh: 35,
    waypoints: [
      { lat: 32.2432, lon: 77.1887 }, // Manali Mall Rd
      { lat: 32.2625, lon: 77.1835 }, // Bahang
      { lat: 32.2830, lon: 77.1752 }, // Palchan
      { lat: 32.3015, lon: 77.1630 }, // Solang Valley approach
      { lat: 32.3164, lon: 77.1562 }, // Dhundi Hairpins
      { lat: 32.3642, lon: 77.1330 }, // Atal Tunnel South Portal
    ],
    // OpenStreetMap / OSRM NH-3 driving geometry (~23.2 km simplified from 24.2 km full, 1,894–3,089 m)
    roadPoints: [
      { lat: 32.24323, lon: 77.1887 },
      { lat: 32.24336, lon: 77.18782 },
      { lat: 32.24544, lon: 77.18808 },
      { lat: 32.2459, lon: 77.19014 },
      { lat: 32.24773, lon: 77.1911 },
      { lat: 32.26214, lon: 77.18673 },
      { lat: 32.26346, lon: 77.18553 },
      { lat: 32.26725, lon: 77.18405 },
      { lat: 32.26888, lon: 77.18213 },
      { lat: 32.27219, lon: 77.18093 },
      { lat: 32.27773, lon: 77.18026 },
      { lat: 32.28119, lon: 77.18107 },
      { lat: 32.28867, lon: 77.17894 },
      { lat: 32.28768, lon: 77.17949 },
      { lat: 32.29072, lon: 77.17952 },
      { lat: 32.29111, lon: 77.17983 },
      { lat: 32.28895, lon: 77.17981 },
      { lat: 32.29278, lon: 77.18078 },
      { lat: 32.29871, lon: 77.18373 },
      { lat: 32.30421, lon: 77.18322 },
      { lat: 32.30695, lon: 77.18026 },
      { lat: 32.30787, lon: 77.17694 },
      { lat: 32.30864, lon: 77.17594 },
      { lat: 32.30858, lon: 77.17693 },
      { lat: 32.30996, lon: 77.17489 },
      { lat: 32.31021, lon: 77.17401 },
      { lat: 32.30975, lon: 77.17356 },
      { lat: 32.31038, lon: 77.1719 },
      { lat: 32.31182, lon: 77.17081 },
      { lat: 32.311, lon: 77.17006 },
      { lat: 32.31236, lon: 77.16904 },
      { lat: 32.31266, lon: 77.16737 },
      { lat: 32.31407, lon: 77.16589 },
      { lat: 32.31409, lon: 77.16457 },
      { lat: 32.31368, lon: 77.1654 },
      { lat: 32.31163, lon: 77.16451 },
      { lat: 32.31299, lon: 77.16366 },
      { lat: 32.31409, lon: 77.15978 },
      { lat: 32.31495, lon: 77.15968 },
      { lat: 32.31501, lon: 77.15755 },
      { lat: 32.31425, lon: 77.15705 },
      { lat: 32.31422, lon: 77.15794 },
      { lat: 32.31245, lon: 77.15919 },
      { lat: 32.31285, lon: 77.15765 },
      { lat: 32.31909, lon: 77.15309 },
      { lat: 32.32093, lon: 77.15057 },
      { lat: 32.32212, lon: 77.15049 },
      { lat: 32.32331, lon: 77.14885 },
      { lat: 32.32456, lon: 77.1495 },
      { lat: 32.33073, lon: 77.14924 },
      { lat: 32.32618, lon: 77.14797 },
      { lat: 32.32711, lon: 77.14841 },
      { lat: 32.32838, lon: 77.14768 },
      { lat: 32.3296, lon: 77.14834 },
      { lat: 32.33108, lon: 77.14757 },
      { lat: 32.33364, lon: 77.14535 },
      { lat: 32.33429, lon: 77.14368 },
      { lat: 32.33567, lon: 77.14245 },
      { lat: 32.33847, lon: 77.14172 },
      { lat: 32.33901, lon: 77.14075 },
      { lat: 32.34018, lon: 77.14127 },
      { lat: 32.34146, lon: 77.13874 },
      { lat: 32.34192, lon: 77.13993 },
      { lat: 32.34234, lon: 77.13686 },
      { lat: 32.34538, lon: 77.13346 },
      { lat: 32.35058, lon: 77.13058 },
      { lat: 32.35155, lon: 77.13109 },
      { lat: 32.35425, lon: 77.12859 },
      { lat: 32.35545, lon: 77.12857 },
      { lat: 32.35422, lon: 77.12902 },
      { lat: 32.35229, lon: 77.13149 },
      { lat: 32.35488, lon: 77.12952 },
      { lat: 32.35621, lon: 77.12928 },
      { lat: 32.35411, lon: 77.13087 },
      { lat: 32.35356, lon: 77.132 },
      { lat: 32.35577, lon: 77.13028 },
      { lat: 32.35476, lon: 77.13234 },
      { lat: 32.35204, lon: 77.13527 },
      { lat: 32.35531, lon: 77.13378 },
      { lat: 32.35731, lon: 77.13146 },
      { lat: 32.36408, lon: 77.13343 },
    ],
  },
  'kufri-narkanda': {
    id: 'kufri-narkanda',
    name: 'Kufri – Narkanda (NH-5)',
    speedKmh: 30,
    waypoints: [
      { lat: 31.0979, lon: 77.2678 }, // Kufri
      { lat: 31.1125, lon: 77.3110 }, // Fagu
      { lat: 31.1214, lon: 77.3568 }, // Theog
      { lat: 31.2102, lon: 77.4056 }, // Matiana
      { lat: 31.2578, lon: 77.4601 }, // Narkanda
    ],
    // OpenStreetMap / OSRM NH-5 ridge driving geometry (~44.0 km simplified from 47.4 km full, 2,258–2,725 m)
    roadPoints: [
      { lat: 31.09802, lon: 77.26796 },
      { lat: 31.1007, lon: 77.26555 },
      { lat: 31.10094, lon: 77.26324 },
      { lat: 31.1006, lon: 77.26693 },
      { lat: 31.09697, lon: 77.27093 },
      { lat: 31.09712, lon: 77.27509 },
      { lat: 31.09871, lon: 77.27836 },
      { lat: 31.09453, lon: 77.28037 },
      { lat: 31.09361, lon: 77.28486 },
      { lat: 31.08822, lon: 77.28803 },
      { lat: 31.08599, lon: 77.30086 },
      { lat: 31.09107, lon: 77.30883 },
      { lat: 31.09746, lon: 77.31412 },
      { lat: 31.10017, lon: 77.3144 },
      { lat: 31.10243, lon: 77.31657 },
      { lat: 31.10828, lon: 77.31564 },
      { lat: 31.11131, lon: 77.31783 },
      { lat: 31.11317, lon: 77.32021 },
      { lat: 31.11345, lon: 77.32422 },
      { lat: 31.11543, lon: 77.32547 },
      { lat: 31.11944, lon: 77.33276 },
      { lat: 31.1191, lon: 77.33635 },
      { lat: 31.12491, lon: 77.33768 },
      { lat: 31.12755, lon: 77.34062 },
      { lat: 31.12723, lon: 77.3463 },
      { lat: 31.12993, lon: 77.35055 },
      { lat: 31.12727, lon: 77.35145 },
      { lat: 31.12623, lon: 77.35393 },
      { lat: 31.12105, lon: 77.35714 },
      { lat: 31.11831, lon: 77.36056 },
      { lat: 31.1169, lon: 77.37128 },
      { lat: 31.11814, lon: 77.37511 },
      { lat: 31.12009, lon: 77.37697 },
      { lat: 31.12167, lon: 77.3764 },
      { lat: 31.1227, lon: 77.37914 },
      { lat: 31.12459, lon: 77.38027 },
      { lat: 31.12579, lon: 77.3842 },
      { lat: 31.12925, lon: 77.38499 },
      { lat: 31.13208, lon: 77.38285 },
      { lat: 31.1359, lon: 77.38637 },
      { lat: 31.13839, lon: 77.38461 },
      { lat: 31.13955, lon: 77.38705 },
      { lat: 31.1454, lon: 77.38591 },
      { lat: 31.15643, lon: 77.3792 },
      { lat: 31.1716, lon: 77.37523 },
      { lat: 31.17377, lon: 77.37686 },
      { lat: 31.17476, lon: 77.37596 },
      { lat: 31.17534, lon: 77.38081 },
      { lat: 31.17841, lon: 77.38242 },
      { lat: 31.17986, lon: 77.38141 },
      { lat: 31.18712, lon: 77.38321 },
      { lat: 31.18991, lon: 77.37995 },
      { lat: 31.19244, lon: 77.37948 },
      { lat: 31.19426, lon: 77.38285 },
      { lat: 31.19405, lon: 77.38783 },
      { lat: 31.19752, lon: 77.39096 },
      { lat: 31.20289, lon: 77.39257 },
      { lat: 31.20456, lon: 77.39561 },
      { lat: 31.2079, lon: 77.39734 },
      { lat: 31.20776, lon: 77.39923 },
      { lat: 31.21079, lon: 77.40551 },
      { lat: 31.21278, lon: 77.40772 },
      { lat: 31.2158, lon: 77.40847 },
      { lat: 31.21874, lon: 77.41242 },
      { lat: 31.21723, lon: 77.41452 },
      { lat: 31.21361, lon: 77.41416 },
      { lat: 31.20873, lon: 77.41658 },
      { lat: 31.2082, lon: 77.41879 },
      { lat: 31.20592, lon: 77.42038 },
      { lat: 31.20232, lon: 77.42049 },
      { lat: 31.20225, lon: 77.42143 },
      { lat: 31.20598, lon: 77.42532 },
      { lat: 31.20746, lon: 77.42536 },
      { lat: 31.20875, lon: 77.42902 },
      { lat: 31.21113, lon: 77.4282 },
      { lat: 31.22171, lon: 77.43596 },
      { lat: 31.22458, lon: 77.43486 },
      { lat: 31.23321, lon: 77.42707 },
      { lat: 31.23533, lon: 77.42875 },
      { lat: 31.23999, lon: 77.42675 },
      { lat: 31.2418, lon: 77.42932 },
      { lat: 31.24036, lon: 77.4316 },
      { lat: 31.24318, lon: 77.43274 },
      { lat: 31.24194, lon: 77.43411 },
      { lat: 31.24051, lon: 77.43377 },
      { lat: 31.23986, lon: 77.43579 },
      { lat: 31.23809, lon: 77.43591 },
      { lat: 31.23852, lon: 77.43771 },
      { lat: 31.24151, lon: 77.43804 },
      { lat: 31.24248, lon: 77.43935 },
      { lat: 31.24417, lon: 77.44293 },
      { lat: 31.24265, lon: 77.44458 },
      { lat: 31.24623, lon: 77.44522 },
      { lat: 31.24635, lon: 77.44774 },
      { lat: 31.24809, lon: 77.44799 },
      { lat: 31.24912, lon: 77.45024 },
      { lat: 31.25198, lon: 77.44965 },
      { lat: 31.25596, lon: 77.4589 },
      { lat: 31.255, lon: 77.46084 },
      { lat: 31.25794, lon: 77.45944 },
    ],
  },
  'tangmarg-gulmarg': {
    id: 'tangmarg-gulmarg',
    name: 'Tangmarg – Gulmarg',
    speedKmh: 25,
    waypoints: [
      { lat: 34.0583, lon: 74.4265 }, // Tangmarg
      { lat: 34.0510, lon: 74.4050 }, // Drung bend
      { lat: 34.0485, lon: 74.3910 }, // Pine forest hairpins
      { lat: 34.0484, lon: 74.3805 }, // Gulmarg Bowl
    ],
    // OpenStreetMap / OSRM Gulmarg Rd driving geometry (~12.9 km simplified from 13.6 km full, 2,144–2,717 m)
    roadPoints: [
      { lat: 34.05925, lon: 74.42629 },
      { lat: 34.0577, lon: 74.42042 },
      { lat: 34.05697, lon: 74.41999 },
      { lat: 34.05988, lon: 74.4207 },
      { lat: 34.06283, lon: 74.42071 },
      { lat: 34.06056, lon: 74.41904 },
      { lat: 34.06148, lon: 74.41764 },
      { lat: 34.06233, lon: 74.41803 },
      { lat: 34.06204, lon: 74.41682 },
      { lat: 34.06389, lon: 74.41655 },
      { lat: 34.06199, lon: 74.41439 },
      { lat: 34.06077, lon: 74.4138 },
      { lat: 34.06126, lon: 74.41281 },
      { lat: 34.0606, lon: 74.41237 },
      { lat: 34.06047, lon: 74.41288 },
      { lat: 34.05882, lon: 74.41266 },
      { lat: 34.05934, lon: 74.41385 },
      { lat: 34.05763, lon: 74.41332 },
      { lat: 34.05744, lon: 74.41374 },
      { lat: 34.05496, lon: 74.41398 },
      { lat: 34.05339, lon: 74.4125 },
      { lat: 34.05358, lon: 74.4132 },
      { lat: 34.05321, lon: 74.41385 },
      { lat: 34.05223, lon: 74.41355 },
      { lat: 34.05089, lon: 74.4113 },
      { lat: 34.05096, lon: 74.41013 },
      { lat: 34.04877, lon: 74.40932 },
      { lat: 34.04768, lon: 74.40803 },
      { lat: 34.04775, lon: 74.40693 },
      { lat: 34.04633, lon: 74.4056 },
      { lat: 34.04469, lon: 74.40444 },
      { lat: 34.04463, lon: 74.40552 },
      { lat: 34.04269, lon: 74.40496 },
      { lat: 34.04136, lon: 74.40349 },
      { lat: 34.04237, lon: 74.40357 },
      { lat: 34.04294, lon: 74.40256 },
      { lat: 34.04309, lon: 74.40319 },
      { lat: 34.04345, lon: 74.40311 },
      { lat: 34.04313, lon: 74.40069 },
      { lat: 34.04401, lon: 74.40102 },
      { lat: 34.04439, lon: 74.40015 },
      { lat: 34.04568, lon: 74.40047 },
      { lat: 34.04676, lon: 74.40212 },
      { lat: 34.05017, lon: 74.40295 },
      { lat: 34.04899, lon: 74.40196 },
      { lat: 34.04708, lon: 74.40149 },
      { lat: 34.04662, lon: 74.40065 },
      { lat: 34.04671, lon: 74.39978 },
      { lat: 34.04552, lon: 74.39836 },
      { lat: 34.04377, lon: 74.39817 },
      { lat: 34.04274, lon: 74.39731 },
      { lat: 34.04066, lon: 74.39714 },
      { lat: 34.04021, lon: 74.39635 },
      { lat: 34.03892, lon: 74.39579 },
      { lat: 34.03747, lon: 74.39603 },
      { lat: 34.03885, lon: 74.39542 },
      { lat: 34.04034, lon: 74.39577 },
      { lat: 34.04107, lon: 74.39662 },
      { lat: 34.04313, lon: 74.3959 },
      { lat: 34.0445, lon: 74.39674 },
      { lat: 34.04646, lon: 74.39655 },
      { lat: 34.04888, lon: 74.39747 },
      { lat: 34.05077, lon: 74.39614 },
      { lat: 34.04929, lon: 74.39469 },
      { lat: 34.04712, lon: 74.38858 },
      { lat: 34.04566, lon: 74.38639 },
      { lat: 34.04605, lon: 74.38514 },
      { lat: 34.04588, lon: 74.3832 },
      { lat: 34.04648, lon: 74.38304 },
      { lat: 34.0468, lon: 74.38424 },
      { lat: 34.04785, lon: 74.38447 },
      { lat: 34.0482, lon: 74.38322 },
      { lat: 34.04903, lon: 74.38254 },
      { lat: 34.04838, lon: 74.38051 },
    ],
  },
};

/** Fallback linear interpolation if roadPoints is omitted. */
export function densifyWaypoints(waypoints: LatLon[], stepsPerLeg = 12): LatLon[] {
  const pts: LatLon[] = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i]!;
    const b = waypoints[i + 1]!;
    for (let s = 0; s < stepsPerLeg; s++) {
      const t = s / stepsPerLeg;
      pts.push({
        lat: a.lat + (b.lat - a.lat) * t,
        lon: a.lon + (b.lon - a.lon) * t,
      });
    }
  }
  pts.push(waypoints[waypoints.length - 1]!);
  return pts;
}

export interface StoredHorizonFile {
  corridorId: string;
  name: string;
  speedKmh: number;
  builtAt: string;
  points: Array<{
    index: number;
    lat: number;
    lon: number;
    elevationM: number;
    horizonDeg: number[];
  }>;
}

export function hydrateHorizons(file: StoredHorizonFile): PointHorizon[] {
  return file.points.map((p) => ({
    index: p.index,
    lat: p.lat,
    lon: p.lon,
    elevationM: p.elevationM,
    horizonDeg: new Float32Array(p.horizonDeg),
  }));
}

export function isValidCorridorId(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(CORRIDORS, id);
}

/**
 * Compact payload for CloudFront & API Gateway (schemaVersion: 2).
 * Includes real 72-bearing horizon profiles for start, midpoint, end, bottleneck,
 * and up to 4 permanently shaded canyon bends.
 */
export function buildPublicPayload(
  corridor: StoredHorizonFile,
  rec: DepartureRecommendation,
  horizons?: PointHorizon[],
) {
  const firstPt = rec.points[0];
  const timeSlots = (firstPt?.schedule.timesMinutes ?? []).map(
    (m) => formatMinutesAsIst(m) ?? '00:00',
  );

  const horizonProfiles: Record<string, number[]> = {};
  if (horizons && horizons.length > 0) {
    const keyIndices = new Set<number>([0, Math.floor(horizons.length / 2), horizons.length - 1]);
    if (rec.controllingPointIndex !== null && rec.controllingPointIndex >= 0 && rec.controllingPointIndex < horizons.length) {
      keyIndices.add(rec.controllingPointIndex);
    }
    let addedPermanent = 0;
    for (const p of rec.points) {
      if (p.neverClears && addedPermanent < 4) {
        keyIndices.add(p.index);
        addedPermanent++;
      }
    }
    for (const idx of keyIndices) {
      const h = horizons[idx];
      if (h) {
        horizonProfiles[String(idx)] = Array.from(h.horizonDeg, (v) =>
          Number((Number.isFinite(v) ? v : 0).toFixed(1)),
        );
      }
    }
  }

  return {
    schemaVersion: PAYLOAD_SCHEMA_VERSION,
    corridorId: corridor.corridorId,
    name: corridor.name,
    date: rec.dateIso,
    generatedAt: new Date().toISOString(),
    weather: {
      overnightMinTempC: Number(rec.weather.minTempC.toFixed(1)),
      ...(typeof rec.weather.minDewPointC === 'number'
        ? { dewPointMinC: Number(rec.weather.minDewPointC.toFixed(1)) }
        : {}),
      precipMm: Number(rec.weather.maxPrecipMm.toFixed(2)),
      frostRisk: rec.weather.freezeRiskActive ? 'HIGH' : 'LOW',
    },
    recommendation: {
      leaveAt: rec.recommendedDeparture,
      speedKmh: rec.speedKmh,
      controllingPointIndex: rec.controllingPointIndex,
      alwaysShadedCount: rec.alwaysShadedCount,
    },
    timeSlots,
    points: rec.points.map((p) => ({
      index: p.index,
      lat: Number(p.lat.toFixed(5)),
      lon: Number(p.lon.toFixed(5)),
      km: Number(p.km.toFixed(2)),
      elevationM: Math.round(p.elevationM),
      firstSun: p.schedule.firstSun,
      lastSun: p.schedule.lastSun,
      freezeRisk: p.freezeRisk,
      neverClears: p.neverClears,
      morningShadeHours: Number(p.schedule.morningShadeHours.toFixed(2)),
      maxRidgeDeg: Number(p.maxRidgeDeg.toFixed(1)),
      sunlitMask: Array.from(p.schedule.sunlitMask).join(''),
    })),
    ...(Object.keys(horizonProfiles).length > 0 ? { horizonProfiles } : {}),
  };
}