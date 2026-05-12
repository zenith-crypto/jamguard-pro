# JustJam — Urban Traffic Intelligence & Safety Command Center

A dark, glassmorphic "cyber-ops" dashboard with cyan/amber neon accents, built on TanStack Start + shadcn/ui + Lovable Cloud.

## Design system
- Pure dark theme (near-black `oklch` background), glass surfaces (blurred translucent cards with subtle border).
- Neon accents: **Cyan** (primary, data/active), **Amber** (warning/critical highlights).
- Typography: monospaced display (JetBrains Mono) for KPIs/coordinates + Inter for body.
- Motion: subtle scanline pulses on KPIs, animated count-ups, map pulse markers, sidebar slide.
- All tokens in `src/styles.css` (oklch). No hardcoded colors in components.

## App shell
- Collapsible left sidebar (shadcn `Sidebar`) with nav: Command, Simulator, Incidents, Analytics.
- Top bar: JustJam logo mark, live clock, system status pill, sidebar trigger.
- Routes (TanStack file-based):
  - `/` Command Dashboard
  - `/simulator` AI What-If Simulator
  - `/incidents` Incident Management
  - `/analytics` Urban Analytics

## Screens

### 1. Command Dashboard (`/`)
- Full-bleed interactive **Leaflet** map (dark CartoDB tiles) with animated pulsing hotspot markers (severity-colored).
- Floating glass overlays:
  - **KPI strip** (top): Avg Speed (km/h), Congestion Reduction %, CO₂ Saved Today (kg) — animated count-ups.
  - **Right-rail "30-Min Proactive Forecast"**: cards per road segment with probability bar, ETA window, neon severity ring.
  - **Bottom mini-feed**: latest 3 incidents.
- Data: read from `traffic_incidents` and `congestion_predictions`; seeded sample rows.

### 2. AI Simulator (`/simulator`)
- Left panel: scenario controls (event type select: Heavy Rain / Construction / Accident / Event Crowd; intensity slider; affected zone select).
- "Run ST-GNN Simulation" button → animated loading (fake inference 1.5s) then renders:
  - Predicted traffic shift heatmap (mini Leaflet or SVG grid).
  - Before/after metrics (delta cards).
  - Recharts line: predicted speed over next 60 min.

### 3. Incident Management (`/incidents`)
- Tabs: Hazard Warnings | Suspicious Driving Patterns.
- Live feed table/cards with severity badges (Low/Medium/Critical — color-mapped tokens).
- **Emergency Green Wave** prominent toggle button (top): on click, inserts row in `traffic_incidents` with type `green_wave_activated`, fires sonner toast, animates a green corridor sweep across a small map preview.

### 4. Urban Analytics (`/analytics`)
- Recharts:
  - Area chart: CO₂ reduction over 14 days.
  - Bar chart: fuel saved per district.
  - Line chart: climate-resilient planning score trend.
- KPI tiles for totals.

## Backend (Lovable Cloud)
Enable Cloud, then create migration with these tables (RLS enabled, public read for demo, public insert for green-wave demo):

- `traffic_incidents` (id uuid pk, location text, lat float8, lng float8, type text, severity text, timestamp timestamptz default now())
- `congestion_predictions` (id uuid pk, road_segment text, probability float8, timeframe text, lat float8, lng float8, created_at timestamptz default now())
- `environmental_metrics` (id uuid pk, co2_reduction float8, fuel_saved float8, date date)

Seed ~10 incidents, ~6 predictions, 14 days of metrics via insert tool after migration.

## Tech additions
- `bun add leaflet react-leaflet` (+ `@types/leaflet`)
- `recharts` (already typical), `sonner` (already in template)
- All Supabase reads via browser client (publishable key, RLS public-read) — no auth needed for demo.

## Build order
1. Enable Lovable Cloud + create tables + seed data.
2. Define design tokens in `src/styles.css` (dark cyber palette, glass utility, neon shadow).
3. App shell: sidebar, root layout, route files.
4. Command Dashboard (map + KPIs + forecasts).
5. Incidents (with Green Wave action).
6. Simulator.
7. Analytics charts.
8. Polish: animations, empty/loading states, SEO meta per route.

## Notes / assumptions
- Using **Leaflet** (free, no token) instead of Mapbox to avoid API key setup. Tell me if you want Mapbox instead — I'll wire a `MAPBOX_TOKEN` secret.
- Demo uses public RLS policies (no auth) for simplicity. Can layer auth later.
- "ST-GNN simulation" is a deterministic mock for visual demo; no real model.
