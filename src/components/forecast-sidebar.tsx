import { Brain } from "lucide-react";

import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import type { ForecastHorizonMinutes } from "@/lib/predict-traffic-flow";
import { cn } from "@/lib/utils";

const HORIZONS: ForecastHorizonMinutes[] = [15, 30, 60];

const HORIZON_STYLE: Record<ForecastHorizonMinutes, { label: string; pill: string }> = {
  15: { label: "T+15m · early spillback", pill: "bg-[oklch(0.88_0.17_102/0.35)] border-[oklch(0.88_0.17_102/0.65)] text-[oklch(0.93_0.08_102)]" },
  30: { label: "T+30m · building queue", pill: "bg-[oklch(0.74_0.19_55/0.35)] border-[oklch(0.74_0.19_55/0.65)] text-[oklch(0.92_0.12_55)]" },
  60: { label: "T+60m · peak incoming load", pill: "bg-[oklch(0.62_0.26_24/0.4)] border-[oklch(0.62_0.26_24/0.75)] text-[oklch(0.95_0.06_24)]" },
};

function horizonIndex(m: ForecastHorizonMinutes) {
  return HORIZONS.indexOf(m);
}

type Props = {
  value: ForecastHorizonMinutes;
  onChange: (m: ForecastHorizonMinutes) => void;
  loading?: boolean;
  className?: string;
};

export function PredictionSlider({ value, onChange, loading = false }: Omit<Props, "className">) {
  const idx = horizonIndex(value);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Label className="font-display text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Forecast horizon
        </Label>
        <span
          className={cn(
            "rounded-md border px-2 py-0.5 font-display text-[10px] uppercase tracking-[0.14em]",
            HORIZON_STYLE[value].pill,
          )}
        >
          T+{value}m
        </span>
      </div>

      <Slider
        value={[idx]}
        min={0}
        max={2}
        step={1}
        disabled={loading}
        onValueChange={(v) => {
          const next = v[0];
          if (next === undefined) return;
          onChange(HORIZONS[next] ?? 15);
        }}
        className="py-1 [&_[role=slider]]:border-[oklch(0.72_0.18_200)] [&_[role=slider]]:bg-[oklch(0.14_0.03_250)] [&_[role=slider]]:shadow-[0_0_12px_oklch(0.72_0.18_200/0.55)]"
      />

      <div className="flex justify-between gap-1 font-display text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
        {HORIZONS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            className={cn(
              "rounded px-1.5 py-0.5 transition",
              m === value ? "text-primary text-glow-cyan" : "hover:text-foreground",
            )}
          >
            {m}m
          </button>
        ))}
      </div>

      <p className="font-display text-[10px] leading-snug text-muted-foreground">{HORIZON_STYLE[value].label}</p>
      {loading ? (
        <p className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground animate-pulse">syncing graph…</p>
      ) : null}
    </div>
  );
}

export function ForecastSidebar({ value, onChange, loading, className }: Props) {
  return (
    <GlassPanel strong className={cn("neon-cyan overflow-hidden rounded-xl border border-primary/35 shadow-[0_0_24px_oklch(0.72_0.18_200/0.18)]", className)}>
      <PanelHeader
        title="30-Minute proactive forecast"
        caption="ST-GNN · incoming congestion tint"
        accent="cyan"
        right={
          <span className="flex items-center gap-1 rounded border border-primary/30 bg-primary/10 px-2 py-0.5 font-display text-[9px] uppercase tracking-[0.18em] text-primary">
            <Brain className="h-3 w-3 animate-pulse-soft" />
            mock infer
          </span>
        }
      />
      <div className="space-y-4 px-4 py-3">
        <PredictionSlider value={value} onChange={onChange} loading={loading} />

        <div className="rounded-lg border border-[var(--glass-border)] bg-[oklch(0.12_0.02_250/0.65)] px-3 py-2">
          <div className="mb-2 font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Road tint</div>
          <div className="flex items-center gap-3 font-display text-[9px] uppercase tracking-[0.15em]">
            <LegendDot color="oklch(0.88 0.17 102)" label="15m yellow" />
            <LegendDot color="oklch(0.74 0.19 55)" label="30m orange" />
            <LegendDot color="oklch(0.62 0.26 24)" label="60m red" />
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span
        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-white/10"
        style={{
          background: color,
          boxShadow: `0 0 10px ${color}`,
        }}
      />
      {label}
    </span>
  );
}
