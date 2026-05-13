import { useEffect, useMemo, useState } from "react";
import { Cpu, TrafficCone } from "lucide-react";

import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { CountUp } from "@/components/count-up";
import { MOCK_SIGNAL_STATES, type SignalStateRow } from "@/lib/genai-stack-mock";


type IntersectionTile = SignalStateRow;

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

type Props = {
  /** Optional seed from Supabase / mock; defaults to four demo intersections. */
  initial?: IntersectionTile[];
  className?: string;
};

export function IntersectionGrid({ initial, className }: Props) {
  const initialKey = useMemo(
    () => (initial && initial.length >= 4 ? initial.map((s) => s.intersection_id).join("|") : ""),
    [initial],
  );

  const [tiles, setTiles] = useState<IntersectionTile[]>(() =>
    initial && initial.length >= 4 ? initial.slice(0, 4) : MOCK_SIGNAL_STATES,
  );

  useEffect(() => {
    if (initial && initial.length >= 4) {
      setTiles(initial.slice(0, 4));
    }
  }, [initialKey, initial]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTiles((prev) =>
        prev.map((t) => {
          const oldEff = t.rl_efficiency_score;
          const jitter = (Math.random() - 0.45) * 0.035;
          const nextEff = clamp(
            oldEff + jitter + Math.sin(Date.now() / 8500) * 0.006,
            0.55,
            0.96,
          );
          const deltaEff = nextEff - oldEff;
          const green = clamp(
            Math.round(t.green_light_duration_sec + deltaEff * 38 + (Math.random() - 0.5) * 2),
            28,
            52,
          );
          const throughput = clamp(
            Math.round(t.vehicle_throughput_per_min + deltaEff * 210 + (Math.random() - 0.5) * 5),
            72,
            195,
          );
          return {
            ...t,
            green_light_duration_sec: green,
            rl_efficiency_score: nextEff,
            vehicle_throughput_per_min: throughput,
          };
        }),
      );
    }, 3800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <GlassPanel strong className={`neon-amber overflow-hidden rounded-xl border border-accent/35 shadow-[0_0_22px_oklch(0.78_0.14_75/0.16)] ${className ?? ""}`}>
      <PanelHeader
        title="Adaptive signal control"
        caption="DQN + PPO · live policy refresh"
        accent="amber"
        right={
          <span className="flex items-center gap-1 font-display text-[9px] uppercase tracking-[0.18em] text-accent">
            <Cpu className="h-3 w-3" />
            RL loop
          </span>
        }
      />
      <div className="grid grid-cols-2 gap-2 p-3">
        {tiles.map((t) => (
          <div
            key={t.id || t.intersection_id}
            className="rounded-lg border border-accent/25 bg-[oklch(0.13_0.025_250/0.72)] px-2.5 py-2 shadow-[inset_0_0_20px_oklch(0.78_0.12_75/0.06)]"
          >
            <div className="mb-2 flex items-center justify-between gap-1">
              <span className="truncate font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground">
                {t.intersection_id}
              </span>
              <TrafficCone className="h-3.5 w-3.5 shrink-0 text-accent opacity-80" />
            </div>
            <dl className="space-y-1.5 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              <div className="flex justify-between gap-2">
                <dt>Green light</dt>
                <dd className="tabular-nums text-foreground">
                  <CountUp value={t.green_light_duration_sec} suffix=" s" />
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Throughput</dt>
                <dd className={`tabular-nums ${effTone(t.rl_efficiency_score)}`}>
                  <CountUp value={t.vehicle_throughput_per_min} decimals={0} /> veh/min
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-[var(--glass-border)] pt-1.5">
                <dt>RL efficiency</dt>
                <dd className="tabular-nums text-accent text-glow-amber">
                  <CountUp value={Math.round(t.rl_efficiency_score * 100)} suffix=" %" />
                </dd>
              </div>
            </dl>
            <div className="mt-2 font-mono text-[9px] text-muted-foreground/80">{t.agent_stack}</div>
          </div>
        ))}
      </div>
    </GlassPanel>
  );
}

function effTone(eff: number) {
  if (eff >= 0.82) return "text-[oklch(0.82_0.14_160)]";
  if (eff >= 0.72) return "text-foreground";
  return "text-muted-foreground";
}
