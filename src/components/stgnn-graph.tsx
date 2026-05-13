import { useMemo } from "react";
import { Polyline, CircleMarker, Tooltip } from "react-leaflet";

import type { TrafficPrediction } from "@/lib/traffic-prediction";
import type { ForecastHorizonMinutes } from "@/lib/predict-traffic-flow";

export type { TrafficPrediction } from "@/lib/traffic-prediction";

type OverlayProps = {
  predictions: TrafficPrediction[];
  /** Horizons 15 / 30 / 60 — drives “incoming congestion” road tint (yellow → orange → red). */
  forecastHorizonMinutes: ForecastHorizonMinutes;
};

/** Stroke color by proactive horizon (incoming congestion simulation). */
export function horizonIncomingStroke(minutes: ForecastHorizonMinutes): string {
  if (minutes === 15) return "oklch(0.88 0.17 102)"; // yellow
  if (minutes === 30) return "oklch(0.74 0.19 55)"; // orange
  return "oklch(0.62 0.26 24)"; // red (60m)
}

function congestionCssColor(score: number): string {
  if (score <= 0.3) return "var(--severity-low)";
  if (score <= 0.7) return "var(--severity-medium)";
  return "var(--severity-critical)";
}

function buildNodes(predictions: TrafficPrediction[]) {
  const map = new Map<string, { lat: number; lng: number; maxScore: number; roads: string[] }>();
  for (const p of predictions) {
    const startKey = `${p.lat_start.toFixed(4)},${p.lng_start.toFixed(4)}`;
    const endKey = `${p.lat_end.toFixed(4)},${p.lng_end.toFixed(4)}`;
    for (const [key, lat, lng] of [
      [startKey, p.lat_start, p.lng_start],
      [endKey, p.lat_end, p.lng_end],
    ] as [string, number, number][]) {
      const existing = map.get(key);
      if (existing) {
        existing.maxScore = Math.max(existing.maxScore, p.congestion_score);
        if (!existing.roads.includes(p.road_name)) existing.roads.push(p.road_name);
      } else {
        map.set(key, { lat, lng, maxScore: p.congestion_score, roads: [p.road_name] });
      }
    }
  }
  return Array.from(map.values());
}

function STGNNMapLayer({
  predictions,
  forecastHorizonMinutes,
}: {
  predictions: TrafficPrediction[];
  forecastHorizonMinutes: ForecastHorizonMinutes;
}) {
  const nodes = useMemo(() => buildNodes(predictions), [predictions]);
  const edgeTint = horizonIncomingStroke(forecastHorizonMinutes);

  return (
    <>
      {predictions.map((p) => {
        const isHeavy = p.congestion_score > 0.65;
        return (
          <Polyline
            key={p.id}
            positions={[
              [p.lat_start, p.lng_start],
              [p.lat_end, p.lng_end],
            ]}
            pathOptions={{
              color: edgeTint,
              weight: isHeavy ? 6 : 4,
              opacity: 0.88,
              lineCap: "round",
              lineJoin: "round",
              className: isHeavy ? "stgnn-edge--critical stgnn-horizon-glow" : "stgnn-edge stgnn-horizon-glow",
            }}
          >
            <Tooltip direction="top" opacity={0.97} sticky>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>{p.road_name}</div>
                <div style={{ color: congestionCssColor(p.congestion_score) }}>
                  ST-GNN congestion: {Math.round(p.congestion_score * 100)}%
                </div>
                <div style={{ opacity: 0.75 }}>Horizon: T+{forecastHorizonMinutes}m · Speed {p.predicted_speed} km/h</div>
              </div>
            </Tooltip>
          </Polyline>
        );
      })}

      {nodes.map((n, i) => {
        const isHeavy = n.maxScore > 0.65;
        return (
          <CircleMarker
            key={i}
            center={[n.lat, n.lng]}
            radius={isHeavy ? 7 : 5}
            pathOptions={{
              color: edgeTint,
              fillColor: edgeTint,
              fillOpacity: 0.9,
              weight: 2,
              className: isHeavy ? "detect-core" : "stgnn-node",
            }}
          >
            <Tooltip direction="top" opacity={0.97}>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>
                <div style={{ opacity: 0.7, marginBottom: 2 }}>Intersection</div>
                {n.roads.slice(0, 2).map((r) => (
                  <div key={r} style={{ fontWeight: 600 }}>
                    {r}
                  </div>
                ))}
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </>
  );
}

export function STGNNGraphOverlay({ predictions, forecastHorizonMinutes }: OverlayProps) {
  return <STGNNMapLayer predictions={predictions} forecastHorizonMinutes={forecastHorizonMinutes} />;
}
