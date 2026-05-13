/**
 * Local mock aligned with the 5-Pillar GenAI stack: graph topology (`node_edges`)
 * and adaptive signals (`signal_states`). Used when Supabase has no rows yet.
 */

import type { TrafficPrediction } from "@/lib/traffic-prediction";

export type NodeEdgeRow = {
  id: string;
  edge_id: string;
  from_node: string;
  to_node: string;
  road_name: string | null;
  lat_start: number;
  lng_start: number;
  lat_end: number;
  lng_end: number;
};

export type SignalStateRow = {
  id: string;
  intersection_id: string;
  green_light_duration_sec: number;
  vehicle_throughput_per_min: number;
  rl_efficiency_score: number;
  agent_stack: string;
};

/** Sample Delhi NCR–style edges for ST-GNN overlay fallback geometry. */
export const MOCK_NODE_EDGES: NodeEdgeRow[] = [
  {
    id: "e1",
    edge_id: "ring-a-01",
    from_node: "n-cp",
    to_node: "n-ito",
    road_name: "Ring Road — CP→ITO",
    lat_start: 28.6315,
    lng_start: 77.2167,
    lat_end: 28.628,
    lng_end: 77.241,
  },
  {
    id: "e2",
    edge_id: "mg-02",
    from_node: "n-ito",
    to_node: "n-lax",
    road_name: "MG Road — ITO stretch",
    lat_start: 28.628,
    lng_start: 77.241,
    lat_end: 28.621,
    lng_end: 77.255,
  },
  {
    id: "e3",
    edge_id: "nh48-01",
    from_node: "n-dha",
    to_node: "n-ggn",
    road_name: "NH48 — Dhaula Kuan",
    lat_start: 28.602,
    lng_start: 77.165,
    lat_end: 28.595,
    lng_end: 77.21,
  },
  {
    id: "e4",
    edge_id: "yw-01",
    from_node: "n-noida",
    to_node: "n-akshardham",
    road_name: "Yamuna Bridge approach",
    lat_start: 28.616,
    lng_start: 77.289,
    lat_end: 28.612,
    lng_end: 77.278,
  },
  {
    id: "e5",
    edge_id: "outer-01",
    from_node: "n-peer",
    to_node: "n-anand",
    road_name: "Outer Ring — Peeragarhi",
    lat_start: 28.665,
    lng_start: 77.101,
    lat_end: 28.657,
    lng_end: 77.132,
  },
];

export function mockNodeEdgesToPredictions(edges: NodeEdgeRow[]): TrafficPrediction[] {
  const baseTime = new Date().toISOString();
  return edges.map((e, i) => ({
    id: `${e.edge_id}-${i}`,
    road_name: e.road_name ?? e.edge_id,
    prediction_time: baseTime,
    congestion_score: 0.35,
    predicted_speed: 48,
    lat_start: e.lat_start,
    lng_start: e.lng_start,
    lat_end: e.lat_end,
    lng_end: e.lng_end,
  }));
}

export const MOCK_SIGNAL_STATES: SignalStateRow[] = [
  {
    id: "s1",
    intersection_id: "IX-CP",
    green_light_duration_sec: 42,
    vehicle_throughput_per_min: 118,
    rl_efficiency_score: 0.74,
    agent_stack: "DQN+PPO",
  },
  {
    id: "s2",
    intersection_id: "IX-ITO",
    green_light_duration_sec: 38,
    vehicle_throughput_per_min: 106,
    rl_efficiency_score: 0.71,
    agent_stack: "DQN+PPO",
  },
  {
    id: "s3",
    intersection_id: "IX-DHK",
    green_light_duration_sec: 45,
    vehicle_throughput_per_min: 124,
    rl_efficiency_score: 0.77,
    agent_stack: "DQN+PPO",
  },
  {
    id: "s4",
    intersection_id: "IX-NOIDA-E",
    green_light_duration_sec: 40,
    vehicle_throughput_per_min: 112,
    rl_efficiency_score: 0.69,
    agent_stack: "DQN+PPO",
  },
];
