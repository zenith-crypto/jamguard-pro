import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Gauge, TrendingDown, Leaf, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TrafficMap, type Hotspot } from "@/components/traffic-map";
import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { CountUp } from "@/components/count-up";
import { SeverityBadge } from "@/components/severity-badge";
import { PredictiveTimeline } from "@/components/predictive-timeline";
import { useAuth } from "@/hooks/use-auth";
import { useCorridor } from "@/hooks/use-corridor";
import { inBbox } from "@/lib/corridors";
import { updateLiveMetrics } from "@/lib/live-metrics.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Command Dashboard — JustJam" },
      { name: "description", content: "Live map, KPIs, and 30-minute proactive traffic forecasting." },
    ],
  }),
  component: CommandDashboard,
});

type Incident = {
  id: string;
  location: string;
  lat: number;
  lng: number;
  type: string;
  severity: string;
  timestamp: string;
};

type Prediction = {
  id: string;
  road_segment: string;
  probability: number;
  timeframe: string;
  lat: number;
  lng: number;
};

function CommandDashboard() {
  const incidentsQ = useQuery({
    queryKey: ["incidents"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("traffic_incidents")
        .select("*")
        .order("timestamp", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as Incident[];
    },
    refetchInterval: 15000,
  });

  const predictionsQ = useQuery({
    queryKey: ["predictions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("congestion_predictions")
        .select("*")
        .order("probability", { ascending: false });
      if (error) throw error;
      return data as Prediction[];
    },
  });

  // Live KPIs sourced from `live_metrics` table with Realtime subscription.
  // Writes are admin-only (see RLS); the heartbeat that drives demo updates
  // is gated on the current user's admin role and routed through a
  // server function that re-validates the role server-side.
  const { isAdmin } = useAuth();
  const tickFn = useServerFn(updateLiveMetrics);
  const [metrics, setMetrics] = useState<{
    id: string;
    avg_speed: number;
    congestion_reduction: number;
    co2_saved_today: number;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    let rowId: string | null = null;
    let driver: ReturnType<typeof setInterval> | null = null;

    (async () => {
      const { data } = await supabase
        .from("live_metrics")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!mounted || !data) return;
      rowId = data.id;
      setMetrics(data);

      if (!isAdmin) return; // Only admins drive updates
      let t = 0;
      driver = setInterval(() => {
        t += 1;
        if (!rowId) return;
        tickFn({
          data: {
            id: rowId,
            avg_speed: 32 + Math.sin(t / 4) * 3.5,
            congestion_reduction: 28 + Math.cos(t / 5) * 2.2,
            co2_saved_today: 1840 + (t % 60) * 7,
          },
        }).catch(() => {
          /* swallow — non-admins or transient failures shouldn't break the UI */
        });
      }, 3000);
    })();

    const channel = supabase
      .channel("live_metrics_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_metrics" },
        (payload) => {
          const row = (payload.new ?? payload.old) as typeof metrics;
          if (row) setMetrics(row);
        },
      )
      .subscribe();

    return () => {
      mounted = false;
      if (driver) clearInterval(driver);
      supabase.removeChannel(channel);
    };
  }, [isAdmin, tickFn]);

  const avgSpeed = metrics?.avg_speed ?? 0;
  const congestionReduction = metrics?.congestion_reduction ?? 0;
  const co2Saved = metrics?.co2_saved_today ?? 0;

  const { corridor } = useCorridor();
  const hotspots: Hotspot[] = (incidentsQ.data ?? [])
    .filter((i) => i.type !== "green_wave_activated")
    .filter((i) => inBbox(i.lat, i.lng, corridor));

  return (
    <div className="absolute inset-0 grid-bg">
      {/* Map fills the container */}
      <div className="absolute inset-0">
        <TrafficMap
          hotspots={hotspots}
          center={corridor.center}
          zoom={corridor.zoom}
          bbox={corridor.id === "all" ? null : corridor.bbox}
          className="h-full w-full"
        />
      </div>

      {/* KPI strip */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 grid gap-3 sm:grid-cols-3">
        <Kpi
          icon={<Gauge className="h-4 w-4 text-primary" />}
          label="Current Avg Speed"
          value={<CountUp value={avgSpeed} decimals={1} suffix=" km/h" />}
          accent="cyan"
        />
        <Kpi
          icon={<TrendingDown className="h-4 w-4 text-accent" />}
          label="Congestion Reduction"
          value={<CountUp value={congestionReduction} decimals={1} suffix=" %" />}
          accent="amber"
        />
        <Kpi
          icon={<Leaf className="h-4 w-4 text-[var(--severity-low)]" />}
          label="CO₂ Saved Today"
          value={<CountUp value={co2Saved} suffix=" kg" />}
          accent="cyan"
        />
      </div>

      {/* Right rail: 30-min forecasting */}
      <div className="pointer-events-auto absolute right-3 top-28 bottom-3 z-20 hidden w-[320px] lg:block">
        <GlassPanel strong className="flex h-full flex-col overflow-hidden">
          <PanelHeader
            title="30-Min Proactive Forecast"
            caption="ST-GNN · prob. of congestion"
            right={<Radar className="h-4 w-4 text-primary animate-pulse-soft" />}
          />
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {(predictionsQ.data ?? [])
              .filter((p) => inBbox(p.lat, p.lng, corridor))
              .map((p) => (
                <ForecastCard key={p.id} p={p} />
              ))}
            {predictionsQ.isLoading && (
              <div className="font-display text-[11px] text-muted-foreground">Loading…</div>
            )}
          </div>
        </GlassPanel>
      </div>

      {/* Bottom mini-feed */}
      <div className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 lg:right-[340px]">
        <GlassPanel strong className="overflow-hidden">
          <PanelHeader title="Live Incident Feed" caption="last 3 events" />
          <div className="grid gap-px bg-[var(--glass-border)] sm:grid-cols-3">
            {(hotspots.slice(0, 3)).map((i) => (
              <div key={i.id} className="bg-[oklch(0.18_0.025_250/0.9)] px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display text-[12px] text-foreground truncate">
                    {i.location}
                  </div>
                  <SeverityBadge severity={i.severity} />
                </div>
                <div className="mt-1 font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {i.type.replace(/_/g, " ")}
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  accent: "cyan" | "amber";
}) {
  return (
    <div
      className={`pointer-events-auto glass-strong scanline relative overflow-hidden px-4 py-3 ${
        accent === "cyan" ? "neon-cyan" : "neon-amber"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {icon} {label}
        </div>
        <Clock className="h-3 w-3 text-muted-foreground" />
      </div>
      <div
        className={`mt-1 text-2xl font-bold ${
          accent === "cyan" ? "text-primary text-glow-cyan" : "text-accent text-glow-amber"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function ForecastCard({ p }: { p: Prediction }) {
  const pct = Math.round(p.probability * 100);
  const sev =
    p.probability >= 0.85 ? "critical" : p.probability >= 0.7 ? "high" : p.probability >= 0.55 ? "medium" : "low";
  return (
    <div className="rounded-md border border-[var(--glass-border)] bg-[oklch(0.18_0.025_250/0.7)] p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="font-display text-[12px] leading-tight text-foreground">
          {p.road_segment}
        </div>
        <SeverityBadge severity={sev} />
      </div>
      <div className="mt-2 flex items-center justify-between font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span>{p.timeframe}</span>
        <span className="text-primary">{pct}%</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-background/60">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
