import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { Leaf, Fuel, ThermometerSun } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { CountUp } from "@/components/count-up";
import { useCorridor } from "@/hooks/use-corridor";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Urban Analytics — JustJam" },
      { name: "description", content: "Climate-resilient planning data, fuel waste trends, and CO₂ reduction." },
    ],
  }),
  component: AnalyticsPage,
});

type Metric = { id: string; co2_reduction: number; fuel_saved: number; date: string };

const districts = [
  { name: "Connaught Place", fuel: 482 },
  { name: "Dwarka", fuel: 738 },
  { name: "Saket", fuel: 612 },
  { name: "Noida", fuel: 894 },
  { name: "Rohini", fuel: 540 },
  { name: "Karol Bagh", fuel: 401 },
];

function AnalyticsPage() {
  const { corridor } = useCorridor();
  const inCorridor = (name: string) =>
    corridor.id === "all" || corridor.districts.includes(name);
  const districtData = districts.map((d) => ({ ...d, active: inCorridor(d.name) }));

  const { data } = useQuery({
    queryKey: ["env-metrics"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("environmental_metrics")
        .select("*")
        .order("date", { ascending: true });
      if (error) throw error;
      return data as Metric[];
    },
  });

  const series = useMemo(
    () =>
      (data ?? []).map((m) => ({
        date: new Date(m.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
        co2: +m.co2_reduction.toFixed(1),
        fuel: +m.fuel_saved.toFixed(1),
        resilience: +(60 + Math.random() * 25).toFixed(1),
      })),
    [data],
  );

  const totalCo2 = series.reduce((a, b) => a + b.co2, 0);
  const totalFuel = series.reduce((a, b) => a + b.fuel, 0);
  const avgResilience = series.length ? series.reduce((a, b) => a + b.resilience, 0) / series.length : 0;

  return (
    <div className="absolute inset-0 grid-bg overflow-y-auto p-3">
      <GlassPanel strong className="mb-3 p-4">
        <h1 className="font-display text-xl font-bold text-foreground text-glow-cyan">
          Urban Analytics
        </h1>
        <p className="font-display text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          Climate-resilient planning · 14-day rolling window
        </p>
      </GlassPanel>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat icon={<Leaf className="h-4 w-4 text-[var(--severity-low)]" />} label="Total CO₂ Reduction" value={<CountUp value={totalCo2} decimals={0} suffix=" kg" />} />
        <Stat icon={<Fuel className="h-4 w-4 text-accent" />} label="Total Fuel Saved" value={<CountUp value={totalFuel} decimals={0} suffix=" L" />} accent="amber" />
        <Stat icon={<ThermometerSun className="h-4 w-4 text-primary" />} label="Avg Resilience Score" value={<CountUp value={avgResilience} decimals={1} suffix=" / 100" />} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <GlassPanel strong className="overflow-hidden">
          <PanelHeader title="CO₂ Reduction Trend" caption="kg / day" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="co2g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.78 0.16 160)" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="oklch(0.78 0.16 160)" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" stroke="oklch(0.82 0.16 200 / 0.1)" />
                <XAxis dataKey="date" stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
                <YAxis stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="co2" stroke="oklch(0.78 0.16 160)" fill="url(#co2g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassPanel>

        <GlassPanel strong className="overflow-hidden">
          <PanelHeader
            title="Fuel Waste by District"
            caption={corridor.id === "all" ? "liters · last 24h" : `liters · ${corridor.short}`}
            accent="amber"
          />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtData}>
                <CartesianGrid strokeDasharray="3 6" stroke="oklch(0.82 0.16 200 / 0.1)" />
                <XAxis dataKey="name" stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 10 }} />
                <YAxis stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="fuel" radius={[4, 4, 0, 0]}>
                  {districtData.map((d) => (
                    <Cell
                      key={d.name}
                      fill={d.active ? "oklch(0.82 0.18 75)" : "oklch(0.82 0.18 75 / 0.18)"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassPanel>

        <GlassPanel strong className="overflow-hidden lg:col-span-2">
          <PanelHeader title="Climate-Resilient Planning Score" caption="composite index · 14d" />
          <div className="h-[260px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 6" stroke="oklch(0.82 0.16 200 / 0.1)" />
                <XAxis dataKey="date" stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
                <YAxis stroke="oklch(0.7 0.03 240)" tick={{ fontFamily: "JetBrains Mono", fontSize: 11 }} domain={[40, 100]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="resilience" stroke="oklch(0.82 0.16 200)" strokeWidth={2.5} dot={{ r: 3, fill: "oklch(0.82 0.16 200)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

const tooltipStyle = {
  background: "oklch(0.18 0.02 250 / 0.95)",
  border: "1px solid oklch(0.82 0.16 200 / 0.4)",
  borderRadius: 8,
  fontFamily: "JetBrains Mono",
  fontSize: 12,
} as const;

function Stat({
  icon,
  label,
  value,
  accent = "cyan",
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  accent?: "cyan" | "amber";
}) {
  return (
    <GlassPanel strong className={`relative scanline overflow-hidden p-4 ${accent === "cyan" ? "neon-cyan" : "neon-amber"}`}>
      <div className="flex items-center gap-2 font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
        {icon} {label}
      </div>
      <div className={`mt-1 text-2xl font-bold ${accent === "cyan" ? "text-primary text-glow-cyan" : "text-accent text-glow-amber"}`}>
        {value}
      </div>
    </GlassPanel>
  );
}
