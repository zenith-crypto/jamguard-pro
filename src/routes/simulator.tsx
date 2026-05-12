import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CloudRain, Hammer, Siren as SirenIcon, Users, Cpu, Zap } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CountUp } from "@/components/count-up";

export const Route = createFileRoute("/simulator")({
  head: () => ({
    meta: [
      { title: "AI Simulator — JustJam" },
      { name: "description", content: "ST-GNN what-if simulations: model traffic shifts under rain, construction, accidents, and large events." },
    ],
  }),
  component: SimulatorPage,
});

const scenarios = [
  { value: "rain", label: "Heavy Rain", icon: CloudRain, factor: 1.42 },
  { value: "construction", label: "Road Construction", icon: Hammer, factor: 1.65 },
  { value: "accident", label: "Major Accident", icon: SirenIcon, factor: 1.85 },
  { value: "event", label: "Stadium Event Crowd", icon: Users, factor: 1.55 },
];
const zones = ["Ring Road", "NH-48 Corridor", "Dwarka Expressway", "Noida Expressway", "Outer Ring Road"];

type SimResult = {
  series: { t: string; baseline: number; predicted: number }[];
  deltaSpeed: number;
  deltaCongestion: number;
  reroutes: number;
};

function SimulatorPage() {
  const [scenario, setScenario] = useState("rain");
  const [intensity, setIntensity] = useState(60);
  const [zone, setZone] = useState(zones[0]);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SimResult | null>(null);

  function runSim() {
    setRunning(true);
    setResult(null);
    setTimeout(() => {
      const sc = scenarios.find((s) => s.value === scenario)!;
      const k = sc.factor * (intensity / 60);
      const series = Array.from({ length: 13 }).map((_, i) => {
        const t = `+${i * 5}m`;
        const baseline = 38 - Math.sin(i / 3) * 4;
        const predicted = Math.max(8, baseline / (1 + (k - 1) * Math.min(1, i / 6)));
        return { t, baseline: +baseline.toFixed(1), predicted: +predicted.toFixed(1) };
      });
      const baseAvg = series.reduce((a, b) => a + b.baseline, 0) / series.length;
      const predAvg = series.reduce((a, b) => a + b.predicted, 0) / series.length;
      setResult({
        series,
        deltaSpeed: +(predAvg - baseAvg).toFixed(1),
        deltaCongestion: +(((baseAvg - predAvg) / baseAvg) * 100).toFixed(1),
        reroutes: Math.round(1200 + k * 1800 * (intensity / 100)),
      });
      setRunning(false);
    }, 1400);
  }

  return (
    <div className="absolute inset-0 grid-bg overflow-y-auto p-3">
      <div className="grid gap-3 lg:grid-cols-[360px_1fr]">
        {/* Controls */}
        <GlassPanel strong className="overflow-hidden">
          <PanelHeader title="What-If Configuration" caption="ST-GNN inference engine" accent="amber" />
          <div className="space-y-5 p-4">
            <div>
              <Label>Scenario</Label>
              <Select value={scenario} onValueChange={setScenario}>
                <SelectTrigger className="bg-background/40 font-display">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {scenarios.map((s) => (
                    <SelectItem key={s.value} value={s.value} className="font-display">
                      <div className="flex items-center gap-2">
                        <s.icon className="h-4 w-4" /> {s.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Affected Zone</Label>
              <Select value={zone} onValueChange={setZone}>
                <SelectTrigger className="bg-background/40 font-display">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((z) => (
                    <SelectItem key={z} value={z} className="font-display">{z}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>Intensity</Label>
                <span className="font-display text-xs text-primary text-glow-cyan">{intensity}%</span>
              </div>
              <Slider
                value={[intensity]}
                onValueChange={(v) => setIntensity(v[0])}
                min={10}
                max={100}
                step={5}
                className="mt-2"
              />
            </div>

            <Button
              onClick={runSim}
              disabled={running}
              size="lg"
              className="w-full gap-2 bg-primary font-display tracking-[0.15em] text-primary-foreground neon-cyan hover:bg-primary/90"
            >
              {running ? (
                <>
                  <Cpu className="h-4 w-4 animate-spin" />
                  RUNNING ST-GNN…
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  RUN SIMULATION
                </>
              )}
            </Button>

            <div className="rounded-md border border-[var(--glass-border)] bg-background/30 p-3 font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Model: ST-GNN-Δ7 · Horizon 60m
              <br />Confidence band: ±4.2 km/h
            </div>
          </div>
        </GlassPanel>

        {/* Output */}
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Δ Avg Speed" value={result ? <CountUp value={result.deltaSpeed} decimals={1} suffix=" km/h" /> : "—"} accent="cyan" />
            <Stat label="Congestion Increase" value={result ? <CountUp value={result.deltaCongestion} decimals={1} suffix=" %" /> : "—"} accent="amber" />
            <Stat label="Auto-Reroutes Issued" value={result ? <CountUp value={result.reroutes} /> : "—"} accent="cyan" />
          </div>

          <GlassPanel strong className="overflow-hidden">
            <PanelHeader
              title="Predicted Speed Trajectory"
              caption={result ? `${zone} · next 60 min` : "awaiting simulation"}
            />
            <div className="h-[280px] p-3">
              {result ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.series}>
                    <CartesianGrid strokeDasharray="3 6" stroke="oklch(0.82 0.16 200 / 0.1)" />
                    <XAxis dataKey="t" stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
                    <YAxis stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} unit=" km/h" />
                    <Tooltip
                      contentStyle={{
                        background: "oklch(0.18 0.02 250 / 0.95)",
                        border: "1px solid oklch(0.82 0.16 200 / 0.4)",
                        borderRadius: 8,
                        fontFamily: "JetBrains Mono",
                        fontSize: 12,
                      }}
                    />
                    <Line type="monotone" dataKey="baseline" stroke="oklch(0.7 0.03 240)" strokeDasharray="4 4" strokeWidth={2} dot={false} name="Baseline" />
                    <Line type="monotone" dataKey="predicted" stroke="oklch(0.82 0.18 75)" strokeWidth={2.5} dot={{ r: 3, fill: "oklch(0.82 0.18 75)" }} name="Predicted" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart running={running} />
              )}
            </div>
          </GlassPanel>

          <GlassPanel strong className="overflow-hidden">
            <PanelHeader title="Network Stress Heat" caption="aggregated impact" accent="amber" />
            <div className="h-[180px] p-3">
              {result ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.series}>
                    <defs>
                      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="oklch(0.82 0.16 200)" stopOpacity={0.7} />
                        <stop offset="100%" stopColor="oklch(0.82 0.16 200)" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 6" stroke="oklch(0.82 0.16 200 / 0.1)" />
                    <XAxis dataKey="t" stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
                    <YAxis stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: "oklch(0.18 0.02 250 / 0.95)",
                        border: "1px solid oklch(0.82 0.16 200 / 0.4)",
                        borderRadius: 8,
                        fontFamily: "JetBrains Mono",
                        fontSize: 12,
                      }}
                    />
                    <Area type="monotone" dataKey="predicted" stroke="oklch(0.82 0.16 200)" fill="url(#g1)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart running={running} />
              )}
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-1.5 font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
      {children}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: React.ReactNode; accent: "cyan" | "amber" }) {
  return (
    <GlassPanel strong className={`relative scanline overflow-hidden p-4 ${accent === "cyan" ? "neon-cyan" : "neon-amber"}`}>
      <div className="font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-bold ${accent === "cyan" ? "text-primary text-glow-cyan" : "text-accent text-glow-amber"}`}>
        {value}
      </div>
    </GlassPanel>
  );
}

function EmptyChart({ running }: { running: boolean }) {
  return (
    <div className="grid h-full place-items-center font-display text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
      {running ? (
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 animate-spin text-primary" />
          Computing graph propagation…
        </div>
      ) : (
        "Configure scenario and run simulation"
      )}
    </div>
  );
}
