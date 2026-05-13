import { Activity } from "lucide-react";
import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { cn } from "@/lib/utils";

type Prediction = {
  id: string;
  road_segment: string;
  probability: number;
  lat: number;
  lng: number;
};

const HORIZONS: { key: "t15" | "t30" | "t60"; label: string; factor: number }[] = [
  { key: "t15", label: "15m", factor: 0.82 },
  { key: "t30", label: "30m", factor: 1.0 },
  { key: "t60", label: "60m", factor: 1.18 },
];

// Forecast accuracy target per project report
const ACCURACY = 0.85;

function tone(pct: number): "green" | "yellow" | "red" {
  if (pct < 55) return "green";
  if (pct < 75) return "yellow";
  return "red";
}

const TONE_STYLES: Record<
  "green" | "yellow" | "red",
  { dot: string; text: string; ring: string }
> = {
  green: {
    dot: "bg-[var(--severity-low)]",
    text: "text-[var(--severity-low)]",
    ring: "shadow-[0_0_0_3px_color-mix(in_oklab,var(--severity-low)_25%,transparent)]",
  },
  yellow: {
    dot: "bg-[var(--severity-medium)]",
    text: "text-[var(--severity-medium)]",
    ring: "shadow-[0_0_0_3px_color-mix(in_oklab,var(--severity-medium)_25%,transparent)]",
  },
  red: {
    dot: "bg-[var(--severity-critical)]",
    text: "text-[var(--severity-critical)]",
    ring: "shadow-[0_0_0_3px_color-mix(in_oklab,var(--severity-critical)_30%,transparent)]",
  },
};

function PulseDot({ t }: { t: "green" | "yellow" | "red" }) {
  const s = TONE_STYLES[t];
  return (
    <span className="relative inline-flex h-2.5 w-2.5">
      <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-70", s.dot)} />
      <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", s.dot, s.ring)} />
    </span>
  );
}

export function PredictiveTimeline({ predictions }: { predictions: Prediction[] }) {
  const rows = predictions.slice(0, 12).map((p) => {
    const base = p.probability * 100;
    const horizons = HORIZONS.map((h) => {
      const raw = base * h.factor;
      const pct = Math.max(4, Math.min(98, Math.round(raw)));
      return { ...h, pct, t: tone(pct) };
    });
    const peak = Math.max(...horizons.map((h) => h.pct));
    return { id: p.id, name: p.road_segment, horizons, peak };
  });

  return (
    <GlassPanel strong className="flex h-full flex-col overflow-hidden">
      <PanelHeader
        title="Predictive Timeline"
        caption={`ST-GNN · target ${Math.round(ACCURACY * 100)}% accuracy`}
        right={<Activity className="h-4 w-4 text-primary animate-pulse-soft" />}
      />

      <div className="flex items-center justify-between border-b border-[var(--glass-border)] px-3 py-1.5 font-display text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span>Segment</span>
        <div className="flex w-[150px] justify-between">
          {HORIZONS.map((h) => (
            <span key={h.key} className="w-10 text-center">
              {h.label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {rows.length === 0 && (
          <div className="px-2 py-3 font-display text-[11px] text-muted-foreground">
            No segments in view.
          </div>
        )}
        {rows.map((r) => {
          const peakTone = tone(r.peak);
          return (
            <div
              key={r.id}
              className="rounded-md border border-[var(--glass-border)] bg-[oklch(0.18_0.025_250/0.7)] px-2.5 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <PulseDot t={peakTone} />
                  <div className="truncate font-display text-[12px] leading-tight text-foreground">
                    {r.name}
                  </div>
                </div>
                <div className="flex w-[150px] justify-between">
                  {r.horizons.map((h) => {
                    const s = TONE_STYLES[h.t];
                    return (
                      <div key={h.key} className="flex w-10 flex-col items-center">
                        <span className={cn("font-display text-[12px] font-bold tabular-nums", s.text)}>
                          {h.pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="mt-1.5 flex h-1 w-full overflow-hidden rounded-full bg-background/60">
                {r.horizons.map((h) => (
                  <div
                    key={h.key}
                    className={cn("h-full transition-all duration-700", TONE_STYLES[h.t].dot)}
                    style={{ width: `${100 / 3}%`, opacity: 0.35 + (h.pct / 100) * 0.65 }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--glass-border)] px-3 py-1.5 font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <div className="flex items-center gap-3">
          <LegendDot t="green" label="<55%" />
          <LegendDot t="yellow" label="55–74%" />
          <LegendDot t="red" label="≥75%" />
        </div>
        <span className="text-primary">Live</span>
      </div>
    </GlassPanel>
  );
}

function LegendDot({ t, label }: { t: "green" | "yellow" | "red"; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-1.5 w-1.5 rounded-full", TONE_STYLES[t].dot)} />
      {label}
    </span>
  );
}
