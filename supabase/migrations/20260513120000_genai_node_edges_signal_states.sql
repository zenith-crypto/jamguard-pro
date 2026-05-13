/*
  # GenAI stack graph + adaptive signals (5-Pillar alignment)

  ## Tables
  - `node_edges` — road graph segments between logical nodes (for ST-GNN / routing context)
  - `signal_states` — per-intersection RL-controlled signal metrics

  ## Security
  - RLS enabled; public SELECT for demo dashboards
*/

CREATE TABLE IF NOT EXISTS node_edges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edge_id text NOT NULL,
  from_node text NOT NULL,
  to_node text NOT NULL,
  road_name text,
  lat_start float8 NOT NULL,
  lng_start float8 NOT NULL,
  lat_end float8 NOT NULL,
  lng_end float8 NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_node_edges_edge_id ON node_edges (edge_id);

CREATE TABLE IF NOT EXISTS signal_states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intersection_id text NOT NULL,
  green_light_duration_sec int NOT NULL
    CHECK (green_light_duration_sec >= 10 AND green_light_duration_sec <= 120),
  vehicle_throughput_per_min int NOT NULL
    CHECK (vehicle_throughput_per_min >= 0 AND vehicle_throughput_per_min <= 600),
  rl_efficiency_score float8 NOT NULL
    CHECK (rl_efficiency_score >= 0.0 AND rl_efficiency_score <= 1.0),
  agent_stack text NOT NULL DEFAULT 'DQN+PPO',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_signal_states_intersection
  ON signal_states (intersection_id);

ALTER TABLE node_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE signal_states ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read node_edges"
  ON node_edges FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public can read signal_states"
  ON signal_states FOR SELECT
  TO anon, authenticated
  USING (true);

INSERT INTO node_edges (edge_id, from_node, to_node, road_name, lat_start, lng_start, lat_end, lng_end)
VALUES
  ('ring-a-01', 'n-cp', 'n-ito', 'Ring Road — CP→ITO', 28.6315, 77.2167, 28.628, 77.241),
  ('mg-02', 'n-ito', 'n-lax', 'MG Road — ITO stretch', 28.628, 77.241, 28.621, 77.255),
  ('nh48-01', 'n-dha', 'n-ggn', 'NH48 — Dhaula Kuan', 28.602, 77.165, 28.595, 77.21),
  ('yw-01', 'n-noida', 'n-akshardham', 'Yamuna Bridge approach', 28.616, 77.289, 28.612, 77.278),
  ('outer-01', 'n-peer', 'n-anand', 'Outer Ring — Peeragarhi', 28.665, 77.101, 28.657, 77.132)
ON CONFLICT (edge_id) DO NOTHING;

INSERT INTO signal_states (
  intersection_id,
  green_light_duration_sec,
  vehicle_throughput_per_min,
  rl_efficiency_score,
  agent_stack
)
VALUES
  ('IX-CP', 42, 118, 0.74, 'DQN+PPO'),
  ('IX-ITO', 38, 106, 0.71, 'DQN+PPO'),
  ('IX-DHK', 45, 124, 0.77, 'DQN+PPO'),
  ('IX-NOIDA-E', 40, 112, 0.69, 'DQN+PPO')
ON CONFLICT (intersection_id) DO NOTHING;
