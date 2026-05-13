/*
  # Create traffic_predictions table for ST-GNN visualization

  ## Purpose
  Stores spatiotemporal graph neural network (ST-GNN) predictions for road
  segments in the Delhi NCR grid. Used to power the time-slider forecast
  visualization on the Command Dashboard map.

  ## New Tables
  - `traffic_predictions`
    - `id` (uuid, primary key)
    - `road_name` (text) — human-readable road segment label
    - `prediction_time` (timestamptz) — when this forecast applies (bucketed in 5-min intervals)
    - `congestion_score` (float8, 0.0–1.0) — ST-GNN output; 0 = free-flow, 1 = gridlock
    - `predicted_speed` (int) — km/h estimate for that time window
    - `lat_start`, `lng_start`, `lat_end`, `lng_end` (float8) — edge endpoints for map drawing
    - `created_at` (timestamptz)

  ## Security
  - RLS enabled; public SELECT allowed (demo mode, read-only for anonymous users)
  - No public INSERT/UPDATE/DELETE — data is written via migrations/seeding only
*/

CREATE TABLE IF NOT EXISTS traffic_predictions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  road_name       text NOT NULL,
  prediction_time timestamptz NOT NULL,
  congestion_score float8 NOT NULL DEFAULT 0.0
    CHECK (congestion_score >= 0.0 AND congestion_score <= 1.0),
  predicted_speed int NOT NULL DEFAULT 30
    CHECK (predicted_speed >= 0 AND predicted_speed <= 200),
  lat_start       float8 NOT NULL,
  lng_start       float8 NOT NULL,
  lat_end         float8 NOT NULL,
  lng_end         float8 NOT NULL,
  created_at      timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_traffic_predictions_time
  ON traffic_predictions (prediction_time);

CREATE INDEX IF NOT EXISTS idx_traffic_predictions_road
  ON traffic_predictions (road_name);

ALTER TABLE traffic_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read traffic predictions"
  ON traffic_predictions FOR SELECT
  TO anon, authenticated
  USING (true);
