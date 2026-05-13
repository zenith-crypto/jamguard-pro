import { useEffect, useMemo, useRef, useState } from "react";
import { Polyline, CircleMarker, Tooltip, useMap } from "react-leaflet";
import { Brain } from "lucide-react";

export type TrafficPrediction = {
  id: string;
  road_name: string;
  prediction_time: string;
  congestion_score: number;
  predicted_speed: number;
  lat_start: number;
  lng_start: number;
  lat_end: number;
  lng_end: number;
};

type Props = {
  predictions: TrafficPrediction[];
  sliderStep: number; // 0–6 (T+0 to T+30 in 5-min steps)
  onSliderChange: (step: number) => void;
};

// Map congestion score → stroke color (green / amber / glowing red)
function congestionColor(score: number): string {
  if (score <= 0.3) return "oklch(0.78 0.16 160)";   // green
  if (score <= 0.7) return "oklch(0.82 0.18 75)";    // amber
  return "oklch(0.65 0.27 18)";                        // critical red
}

function congestionCssColor(score: number): string {
  if (score <= 0.3) return "var(--severity-low)";
  if (score <= 0.7) return "var(--severity-medium)";
  return "var(--severity-critical)";
}

// Derive unique intersection nodes from all edge endpoints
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

// Inner map component — renders edges + nodes on the Leaflet map
function STGNNMapLayer({ predictions }: { predictions: TrafficPrediction[] }) {
  const nodes = useMemo(() => buildNodes(predictions), [predictions]);

  return (
    <>
      {/* Edges — road segments colored by congestion */}
      {predictions.map((p) => {
        const color = congestionColor(p.congestion_score);
        const isCritical = p.congestion_score > 0.7;
        return (
          <Polyline
            key={p.id}
            positions={[
              [p.lat_start, p.lng_start],
              [p.lat_end, p.lng_end],
            ]}
            pathOptions={{
              color,
              weight: isCritical ? 6 : 4,
              opacity: 0.88,
              lineCap: "round",
              lineJoin: "round",
              className: isCritical ? "stgnn-edge--critical" : "stgnn-edge",
            }}
          >
            <Tooltip direction="top" opacity={0.97} sticky>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>{p.road_name}</div>
                <div style={{ color: congestionCssColor(p.congestion_score) }}>
                  Congestion: {Math.round(p.congestion_score * 100)}%
                </div>
                <div style={{ opacity: 0.75 }}>Speed: {p.predicted_speed} km/h</div>
              </div>
            </Tooltip>
          </Polyline>
        );
      })}

      {/* Nodes — intersections, color = max adjacent congestion */}
      {nodes.map((n, i) => {
        const color = congestionColor(n.maxScore);
        const isCritical = n.maxScore > 0.7;
        return (
          <CircleMarker
            key={i}
            center={[n.lat, n.lng]}
            radius={isCritical ? 7 : 5}
            pathOptions={{
              color,
              fillColor: color,
              fillOpacity: 0.9,
              weight: 2,
              className: isCritical ? "detect-core" : "stgnn-node",
            }}
          >
            <Tooltip direction="top" opacity={0.97}>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>
                <div style={{ opacity: 0.7, marginBottom: 2 }}>Intersection</div>
                {n.roads.slice(0, 2).map((r) => (
                  <div key={r} style={{ fontWeight: 600 }}>{r}</div>
                ))}
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </>
  );
}

const STEP_LABELS = ["T+0m", "T+5m", "T+10m", "T+15m", "T+20m", "T+25m", "T+30m"];

export function STGNNGraphOverlay({ predictions, sliderStep, onSliderChange }: Props) {
  // Group predictions by road_name + step index
  const allTimes = useMemo(() => {
    const times = Array.from(new Set(predictions.map((p) => p.prediction_time))).sort();
    return times;
  }, [predictions]);

  const stepPredictions = useMemo(() => {
    const targetTime = allTimes[sliderStep];
    if (!targetTime) return predictions.filter((_, i) => i < 15); // fallback: first batch
    return predictions.filter((p) => p.prediction_time === targetTime);
  }, [predictions, allTimes, sliderStep]);

  return <STGNNMapLayer predictions={stepPredictions} />;
}

// ---------------------------------------------------------------------------
// Time Slider — rendered outside the map, overlaid via absolute positioning
// ---------------------------------------------------------------------------

type SliderProps = {
  step: number;
  onChange: (step: number) => void;
  loading?: boolean;
};

export function ForecastTimeSlider({ step, onChange, loading = false }: SliderProps) {
  return (
    <div className="pointer-events-auto absolute bottom-4 left-1/2 z-30 w-[min(580px,90vw)] -translate-x-1/2">
      <div className="glass-strong neon-cyan overflow-hidden rounded-xl px-4 py-3">
        {/* Header row */}
        <div className="mb-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Brain className="h-3.5 w-3.5 text-primary animate-pulse-soft" />
            <span className="font-display text-[10px] uppercase tracking-[0.28em] text-primary text-glow-cyan">
              30-Min Proactive Forecast
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-[11px] font-bold tabular-nums text-foreground">
              {STEP_LABELS[step]}
            </span>
            {loading && (
              <span className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground animate-pulse">
                loading…
              </span>
            )}
          </div>
        </div>

        {/* Slider track */}
        <div className="relative">
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={step}
            onChange={(e) => onChange(Number(e.target.value))}
            className="stgnn-slider w-full"
            aria-label="Forecast time slider"
          />
          {/* Step tick labels */}
          <div className="mt-1 flex justify-between">
            {STEP_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => onChange(i)}
                className={`font-display text-[9px] uppercase tracking-[0.12em] transition ${
                  i === step ? "text-primary text-glow-cyan" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3 font-display text-[9px] uppercase tracking-[0.15em] text-muted-foreground">
            <LegendPip color="var(--severity-low)" label="Free (0–30%)" />
            <LegendPip color="var(--severity-medium)" label="Moderate (31–70%)" />
            <LegendPip color="var(--severity-critical)" label="Critical (71–100%)" />
          </div>
          <div className="hidden sm:flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5">
            <Brain className="h-3 w-3 text-primary" />
            <span className="font-display text-[9px] uppercase tracking-[0.18em] text-primary">
              ST-GNN + Transformer
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function LegendPip({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span
        className="inline-block h-2 w-4 rounded-sm"
        style={{ background: color, boxShadow: `0 0 6px ${color}` }}
      />
      {label}
    </span>
  );
}
