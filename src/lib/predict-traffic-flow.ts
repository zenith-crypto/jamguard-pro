import type { TrafficPrediction } from "@/lib/traffic-prediction";

/** Proactive forecast horizons aligned with the Command Center slider (minutes ahead). */
export type ForecastHorizonMinutes = 15 | 30 | 60;

/**
 * Mock ST-GNN forward pass: maps each horizon to denser "incoming" congestion on the same graph.
 * Varies slightly per edge with a deterministic phase so the map does not look flat.
 */
export function predictTrafficFlow(
  timeStep: ForecastHorizonMinutes,
  baseEdges: TrafficPrediction[],
): TrafficPrediction[] {
  if (baseEdges.length === 0) return [];

  const horizonFactor =
    timeStep === 15 ? 0.38 : timeStep === 30 ? 0.58 : 0.82;

  return baseEdges.map((edge, i) => {
    const phase = Math.sin(i * 0.73 + timeStep * 0.09) * 0.14;
    const ripple = Math.cos((edge.lat_start + edge.lng_start) * 80) * 0.06;
    const congestion_score = Math.min(1, Math.max(0, horizonFactor + phase + ripple));
    const predicted_speed = Math.round(62 * (1 - congestion_score * 0.88));

    return {
      ...edge,
      congestion_score,
      predicted_speed,
      prediction_time: edge.prediction_time,
    };
  });
}

/** Collapse duplicate roads to a single representative edge (first time bucket) for mock propagation. */
export function dedupeEdgesByRoad(predictions: TrafficPrediction[]): TrafficPrediction[] {
  if (predictions.length === 0) return [];

  const times = Array.from(new Set(predictions.map((p) => p.prediction_time))).sort();
  const t0 = times[0] ?? predictions[0].prediction_time;
  const seen = new Set<string>();
  const out: TrafficPrediction[] = [];

  for (const p of predictions) {
    if (p.prediction_time !== t0) continue;
    if (seen.has(p.road_name)) continue;
    seen.add(p.road_name);
    out.push(p);
  }

  return out.length > 0 ? out : [predictions[0]];
}
