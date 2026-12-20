# ThawLine — Himalayan Solar-Shadow & Safe-Departure Engine

> **At 06:40 AM on a Himalayan pass, weather apps say "Sunny."**
> Steep valley walls keep key hairpins in deep ridge shadow for 2–4 hours after astronomical sunrise — locking overnight frost and meltwater across asphalt long after the peaks glow gold.

**Live App:** [https://thawline.amplify.app/](https://thawline.amplify.app/)  
**Demo Video:** _Add final recorded YouTube/Loom walkthrough URL prior to final submission._  
**Hackathon:** WeMakeDevs × AWS Builder Center — Winter Hacks

**ThawLine** is a deterministic, zero-ML topographic solar-shadow engine and 3D terrain explorer. It ingests **AWS Open Data Terrarium DEM tiles** inside `us-east-1`, precomputes 72-bearing horizon profiles (8.0 km reach) along **real OpenStreetMap/OSRM highway geometries** via **AWS Step Functions**, bakes compact daily safety JSONs at **04:00 AM IST**, and serves them globally from **Amazon CloudFront** — letting drivers inspect exact sunlit clearing windows and simulate departures bend-by-bend before turning the key.

---

## Live Production AWS Endpoints

| Path | Endpoint | Backing Service | Observed Response |
| --- | --- | --- | --- |
| **Today's Pre-Baked (IST)** | `https://d2e5tt0othotyn.cloudfront.net/public/{corridorId}/{YYYY-MM-DD}.json` | CloudFront OAC → Private S3 (`AES256`) | `30–90 ms` warm edge hit (`MAA52-P1`), `11.7–17.8 KB` live v1 (`21.5–28.6 KB` raw after real-highway v2 redeploy) |
| **Custom Date On-Demand** | `https://phf9hhe20c.execute-api.us-east-1.amazonaws.com/prod/corridor/{corridorId}?date={YYYY-MM-DD}` | HTTP API Gateway (throttled) → Lambda → DynamoDB TTL cache-aside | `HIT`/`MISS` (`schemaVersion: 2` auto-refreshes stale v1 items), `400` validation for invalid IDs/formats/ranges |

### Corridors Covered (Real OSM/OSRM Driving Polylines)
| Corridor ID | Highway | Route Length (simplified / full OSM) | DEM Elevation Range |
| --- | --- | --- | --- |
| `manali-atal-tunnel` | NH-3 | `23.2 km` / `24.2 km` (81 curved points) | `1,894–3,089 m` |
| `kufri-narkanda` | NH-5 | `44.0 km` / `47.4 km` (100 ridge points) | `2,258–2,725 m` |
| `tangmarg-gulmarg` | Gulmarg Rd | `12.9 km` / `13.6 km` (74 hairpin points) | `2,144–2,717 m` |

> **Deployment note:** `infra/` includes the real OSM highway geometries, previous-evening overnight weather window fix, linear 5° horizon interpolation, `8 km` ray-march reach, Step Functions `Catch` fix, explicit CORS origins, API throttling, 14-day CloudWatch log retention, and DynamoDB v2 self-healing cache. After pulling `main`, redeploy `infra/` and execute `BuildCorridorsStateMachine` to refresh live S3/DynamoDB payloads (see [Deploying Backend Updates](#deploying-backend-updates-infra) below).

---

## Architecture — `us-east-1` Data Locality

```mermaid
flowchart LR
    OD["AWS Open Data S3\nelevation-tiles-prod\n(public HTTPS, us-east-1)"] --> SFN["Step Functions\nInline Map (3x parallel)\nResultPath: null Catch"]
    SFN --> HB["HorizonBuilderLambda\n1024 MB arm64 · 90s"]
    HB -->|"/horizons/{id}.json"| S3["Private S3 Bucket\nOAC + AES256"]
    EB["EventBridge Scheduler\n04:00 AM IST (22:30 UTC)\nRetryPolicy: 3x"] --> DB["DailyBakeLambda\n512 MB arm64"]
    S3 --> DB
    OM["Open-Meteo Hourly\n(date-1) 20:00 → date 07:00 IST"] --> DB
    DB -->|"/public/{id}/{date}.json"| S3
    DB -->|"48h TTL (v2)"| DDB["DynamoDB\nThawLineCache"]
    S3 --> CF["CloudFront CDN\nhttp2and3 + OAC"]
    CF --> WEB["apps/web\nNext.js 15 PWA + MapLibre 3D"]
    WEB --> APIGW["API Gateway HTTP API\n25 req/s · burst 50"]
    APIGW --> DQ["DateQueryLambda\nRange + Schema Validation"]
    DQ <--> DDB
    S3 --> DQ
    OM --> DQ
```

### Key AWS Engineering Choices
- **Data Locality in `us-east-1`:** `HorizonBuilderLambda` pulls Terrarium PNG tiles directly from `elevation-tiles-prod` in the same region ($0 cross-region transfer).
- **Precomputed Static Horizons:** Terrain does not move — the 72-bearing × 200-step (`8.0 km`) bilinear ray-march runs once per corridor via Step Functions, not per user request.
- **Least-Privilege IAM & Explicit CORS:** Every Lambda uses prefix-scoped S3 statements (`/horizons/*` vs `/public/*`) and exact DynamoDB actions (`GetItem`/`PutItem` — no `Scan`, `DeleteItem`, or dead IAM policies). Wildcard `*` CORS is replaced with explicit `AllowedOrigins` (`https://thawline.amplify.app`, `http://localhost:3000`).
- **Observable Live Edge Telemetry:** CloudFront `ResponseHeadersPolicy` exposes `x-cache`, `x-amz-cf-pop`, `x-amz-cf-id`, `x-thawline-source`, `x-thawline-compute-ms`, and `x-thawline-corridor-points`; API Gateway exposes `x-thawline-cache`, `x-thawline-source`, `x-thawline-compute-ms`, `x-thawline-corridor-points`, and `apigw-requestid`.
- **Operational Guardrails:** 14-day CloudWatch LogGroups on all 3 Lambdas, API Gateway stage throttling (`25 rps / 50 burst`), EventBridge Scheduler retry policy, strict Gregorian + forecast-range (`-85d`..`+15d`) `400` validation, and automatic bypass/refresh of stale v1 DynamoDB items lacking `schemaVersion: 2`.

---

## Deterministic Solar & Ray-Marching Math (`infra/src/core/`)

1. **Terrarium Elevation Decode:** `pngjs` 4-byte RGBA stride `(y * 256 + x) * 4`, decoded as `elevation_m = R * 256 + G + B / 256 - 32768`.
2. **Web Mercator Cosine Ground Scale (`z=12`):**
   $$\text{mpp}(\phi, z) = \frac{156543.03392 \cdot \cos(\phi)}{2^z}$$
   At Manali ($32.3^\circ\text{N}$), this yields **~32.3 m/px** (correcting the 18% error of ignoring latitude cosine).
3. **Bilinear Tile-Seam Interpolation:** Elevation samples sit at pixel centers `(i + 0.5)`, interpolated smoothly across stitched tile boundaries with zero staircase artifacts.
4. **72-Bearing Horizon Ray-March (8.0 km):** For every $5^\circ$ compass bearing $\theta$, marches $200 \times 40\text{ m}$ ($8.0\text{ km}$) using Web Mercator southward $y$-sign `dx = +sin(θ)`, `dy = -cos(θ)`, recording $\max_s \operatorname{atan2}(h_s - h_0, d_s)$.
5. **Linear Horizon Bearing Interpolation:** Both backend (`sampleHorizonLinearDeg`) and frontend (`sampleHorizonLinear`) linearly interpolate adjacent $5^\circ$ horizon bins — matching the rendered skyline silhouette with zero rounding drift.
6. **True Previous-Night Weather Window & Safe Departure:**
   - Queries Open-Meteo across `(dateIso - 1) 20:00 → dateIso 07:00 IST` (never tonight's evening).
   - Freeze risk activates when min temp $\le 1.0^\circ\text{C}$, or $\le 2.5^\circ\text{C}$ with precip $> 0.2\text{ mm}$, or $\le 2.0^\circ\text{C}$ within $2.0^\circ\text{C}$ of dew point.
   - Safe departure uses `Math.ceil(t_sun - 60 * d / v)` identically on backend and frontend so arriving at every clearable bend lands at or after `firstSun`.

---

## Verification — 10 Deterministic Vitest Proofs & Live E2E Probe

```bash
cd infra
npm ci
npm test            # 10 deterministic proofs (Vitest)
npm run build       # tsc --noEmit (strict ES2022 / NodeNext)
npm run verify:live # Probes CloudFront, API Gateway, v2 freshness, and 400 validation
```

| # | Proof | Assertion |
| --- | --- | --- |
| 1 | 100 m Vertical Wall (Due East) | At $10^\circ$ sun, shadow ends at ~567.1 m ($\pm 1.1$ px) |
| 2 | Flat-Plane Zero-Horizon Sanity | Zero DEM returns `0°` across all 72 bearings |
| 3 | `suncalc` Winter Solstice Bearing | Manali Dec 21 08:30 IST in `122°–138°` (SE), solar noon `~180°` (S) + calendar guard |
| 4 | Web Mercator Cosine Scale | `z=12` at $32.3^\circ\text{N}$ is `~32.3 m/px` (not `38.2 m/px`) |
| 5 | Bilinear Tile-Seam Continuity | Monotonic continuous ramp across `x=255 -> 256` tile boundary |
| 6 | Safe-Departure Optimizer | Icy bends, permanent-shade `freezeRisk: true` safety, warm-day clear |
| 7 | Bounded `mapWithConcurrency` | Order preservation, strict concurrency cap, rejection propagation |
| 8 | Web Mercator N/S `y`-Sign Trap | Due-North (`0°`) wall casts exact `10°` shadow while South (`180°`) stays `0°` |
| 9 | `decodeTerrariumPng` RGBA Decoder | Verifies 4-byte RGBA stride and `-32,768 m` offset precision |
| 10 | Previous-Night Weather + Linear Horizon | Ensures `(dateIso - 1) 20:00 → dateIso 07:00 IST` window & smooth 5° interpolation |

---

## Frontend 3D Explorer & Offline PWA (`apps/web/`)

Built with **Next.js 15 (static export) + TypeScript + Tailwind CSS + MapLibre GL v5 + Zod + Framer Motion + Lucide + Service Worker PWA**.

- **Color-Blind Safe Alpine Cinema Palette:** Ice-Blue (`#38D4FF`, deepened glow `<= -3°C`), Alpine Slate (`#94A3B8`) for warm non-freezing shade, and Solar Amber-Gold (`#FFB020`) for direct sunlight, paired with dynamic dawn-to-noon terrain hillshade relief and satellite exposure sweep.
- **3 Clean Surfaces + Mobile Compact Mode:**
  1. **Top-Left Decision Card:** Corridor tabs (`Manali` / `Kufri` / `Gulmarg`), `Leave HH:MM AM` hero directive, dynamic **Before / After** strip, collapsible mobile details drawer, opaque mobile `Settings` sheet (`20/25/30/35/45 km/h` + `Today` / `Dec 21 Solstice` / custom date), and shareable URL query state (`?corridor=...&date=...&speed=...`).
  2. **Top-Right Ridge Shadow Check:** True un-clamped 72-bearing DEM mountain skyline silhouette (`0°/20°/40°` reference lines) synchronized with `sunlitMask` + clickable `HairpinInspector`.
  3. **Bottom Playback & Test-Drive Dock:** `Play Sunrise` sweep, isolated `Test Drive` simulator, distance-weighted shaded road profile bar, and `Valley` / `Orbit` / `2D` cameras tuned for `1440×900`, `1366×768`, and `390×844`.
- **Real Offline PWA + Honest Fast Intro:** Lightweight `public/sw.js` + `manifest.json` caches the app shell, chunks, and corridor payloads for true no-signal reloads alongside `localStorage` (`thawline_cache_v2:*`). The once-per-session boot intro binds strictly to real `dataReady` & `mapReady` state (`~1.4–2.4 s`, instant `200 ms` `Skip Intro · Esc`).

```bash
cd apps/web
npm ci
npm run dev     # Works out-of-the-box against live AWS endpoints (no .env required)
npm run build   # Static export -> apps/web/out/ (Amplify / CloudFront / Vercel ready)
```

---

## Deploying Backend Updates (`infra/`)

> **AWS Account / Fork Note:** `RealDev05/thawline` hosts the deployed AWS stack (`thawline-prod`, `us-east-1`). CloudFormation Logical IDs, S3 bucket name (`thawline-artifacts-${AWS::AccountId}`), and DynamoDB table/key schema (`ThawLineCache`, `corridorId` HASH / `date` RANGE) are strictly preserved.

```bash
cd infra
sam build && sam deploy
```

Then rebuild all 3 real-highway horizon profiles and bake today's payloads:
```bash
aws stepfunctions start-execution \
  --region us-east-1 \
  --state-machine-arn "<STATE_MACHINE_ARN>" \
  --input '["manali-atal-tunnel", "kufri-narkanda", "tangmarg-gulmarg"]'

aws lambda invoke \
  --region us-east-1 \
  --function-name "<DAILY_BAKE_LAMBDA_NAME>" \
  /tmp/bake-out.json

# Verify live endpoints + v2 freshness + 400 range validation:
npm run verify:live
```
*(Any stale v1 DynamoDB items for custom dates like `2026-12-21` are automatically detected and refreshed on first request once `DateQueryLambda` deploys.)*

---

## Explicit Engineering & Scientific Scope

- **What ThawLine computes:** Deterministic topographic ridge solar-shadow windows at ~30 m DEM resolution (`z=12` Web Mercator Terrarium, `8.0 km` ray-march) along simplified OpenStreetMap highway geometries, combined with Open-Meteo overnight temperature, dew-point, and precipitation thresholds.
- **What ThawLine does NOT model:** Tree canopies, rock overhangs, retaining walls, wind chill, asphalt thermal inertia, snow-clearing schedules, road salt, or live wet pavement.
- **No black-ice guarantees:** ThawLine does **not** use AI/ML to predict black ice or promise ice-free roads. Always follow Border Roads Organisation (BRO) and local district advisories and drive for real-world conditions.

---

## AI Coding Tools Disclosure (Winter Hacks Requirement)

In accordance with **WeMakeDevs × AWS Builder Center — Winter Hacks** disclosure rules, AI coding assistants were used during development, code review, adversarial UI/math auditing, and documentation refinement (including **Google Antigravity** and LLM coding assistance), alongside human architecture decisions, AWS deployment ownership, testing, and manual verification. All physics formulas, AWS CloudFormation resources, corridor geometries, and test proofs were explicitly reviewed and verified in-repo.

## License

MIT — see [LICENSE](./LICENSE).
