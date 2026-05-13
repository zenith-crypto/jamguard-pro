import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Gauge, TrendingDown, Leaf, Clock, Brain } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TrafficMap, type Hotspot } from "@/components/traffic-map";
import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { CountUp } from "@/components/count-up";
import { SeverityBadge } from "@/components/severity-badge";
import { PredictiveTimeline } from "@/components/predictive-timeline";
import { ForecastSidebar } from "@/components/forecast-sidebar";
import { IntersectionGrid } from "@/components/intersection-grid";
import { STGNNGraphOverlay } from "@/components/stgnn-graph";
import type { TrafficPrediction } from "@/lib/traffic-prediction";
import {
  dedupeEdgesByRoad,
  predictTrafficFlow,
  type ForecastHorizonMinutes,
} from "@/lib/predict-traffic-flow";
import {
  MOCK_NODE_EDGES,
  MOCK_SIGNAL_STATES,
  mockNodeEdgesToPredictions,
  type SignalStateRow,
} from "@/lib/genai-stack-mock";
import { useAuth } from "@/hooks/use-auth";
import { useCorridor } from "@/hooks/use-corridor";
import { inBbox } from "@/lib/corridors";
import { updateLiveMetrics } from "@/lib/live-metrics.functions";
import { useGreenWave } from "@/hooks/use-green-wave";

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

  // ST-GNN traffic predictions for the graph overlay
  const stgnnQ = useQuery({
    queryKey: ["traffic-predictions-stgnn"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("traffic_predictions")
        .select("*")
        .order("prediction_time", { ascending: true });
      if (error) throw error;
      return data as TrafficPrediction[];
    },
  });

  const signalsQ = useQuery({
    queryKey: ["signal_states"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("signal_states")
        .select("*")
        .order("intersection_id");
      if (error) return MOCK_SIGNAL_STATES as SignalStateRow[];
      return (data?.length ? data : MOCK_SIGNAL_STATES) as SignalStateRow[];
    },
  });

  const [forecastHorizon, setForecastHorizon] = useState<ForecastHorizonMinutes>(15);

  const stgnnPredictions = stgnnQ.data ?? [];

  const baseForecastEdges = useMemo(() => {
    if (stgnnPredictions.length > 0) return dedupeEdgesByRoad(stgnnPredictions);
    return mockNodeEdgesToPredictions(MOCK_NODE_EDGES);
  }, [stgnnPredictions]);

  const forecastLayer = useMemo(
    () => predictTrafficFlow(forecastHorizon, baseForecastEdges),
    [forecastHorizon, baseForecastEdges],
  );

  // Live KPIs sourced from `live_metrics` table with Realtime subscription.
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

      if (!isAdmin) return;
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
        }).catch(() => {});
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
  const { activeWave } = useGreenWave();
  const hotspots: Hotspot[] = (incidentsQ.data ?? [])
    .filter((i) => i.type !== "green_wave_activated")
    .filter((i) => inBbox(i.lat, i.lng, corridor));

  return (
    <div className="absolute inset-0 grid-bg">
      {/* Map fills the container */}
      <div className="absolute inset-0">
        <TrafficMap
          hotspots={hotspots}
          emergencyPath={activeWave?.path ?? null}
          center={corridor.center}
          zoom={corridor.zoom}
          bbox={corridor.id === "all" ? null : corridor.bbox}
          className="h-full w-full"
        >
          {/* ST-GNN overlay — mock predictTrafficFlow + horizon tint */}
          {forecastLayer.length > 0 ? (
            <STGNNGraphOverlay
              predictions={forecastLayer}
              forecastHorizonMinutes={forecastHorizon}
            />
          ) : null}
        </TrafficMap>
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

      {/* Model badge — floats below KPI strip on the right */}
      <div className="pointer-events-none absolute right-3 z-20 hidden lg:flex"
        style={{ top: "calc(0.75rem + 76px + 0.75rem)" }}>
        <div className="flex items-center gap-1.5 rounded-md border border-primary/40 bg-[oklch(0.14_0.02_250/0.88)] px-2.5 py-1.5 backdrop-blur-md neon-cyan">
          <Brain className="h-3.5 w-3.5 text-primary animate-pulse-soft" />
          <span className="font-display text-[10px] uppercase tracking-[0.22em] text-primary text-glow-cyan">
            Model: ST-GNN + Transformer
          </span>
        </div>
      </div>

      {/* Left rail: proactive forecast (ST-GNN mock + horizon slider) */}
      <div className="pointer-events-auto absolute left-3 top-28 bottom-28 z-20 hidden w-[min(320px,94vw)] lg:block">
        <ForecastSidebar
          value={forecastHorizon}
          onChange={setForecastHorizon}
          loading={stgnnQ.isLoading}
          className="max-h-full overflow-y-auto"
        />
      </div>

      {/* Right rail: timeline + adaptive signals */}
      <div className="pointer-events-auto absolute right-3 top-28 bottom-28 z-20 hidden w-[340px] flex-col gap-3 overflow-y-auto lg:flex">
        <PredictiveTimeline
          predictions={(predictionsQ.data ?? []).filter((p) => inBbox(p.lat, p.lng, corridor))}
        />
        <IntersectionGrid initial={signalsQ.data && signalsQ.data.length >= 4 ? signalsQ.data : undefined} />
      </div>

      {/* Bottom mini-feed */}
      <div className="pointer-events-auto absolute inset-x-3 bottom-28 z-20 lg:left-[360px] lg:right-[360px]">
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
