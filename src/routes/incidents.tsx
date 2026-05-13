import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Siren, Zap, AlertTriangle, ScanEye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { SeverityBadge } from "@/components/severity-badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { TrafficMap } from "@/components/traffic-map";
import { useCorridor } from "@/hooks/use-corridor";
import { inBbox } from "@/lib/corridors";
import { useGreenWave } from "@/hooks/use-green-wave";

export const Route = createFileRoute("/incidents")({
  head: () => ({
    meta: [
      { title: "Incident Management — JustJam" },
      { name: "description", content: "Real-time hazard warnings, suspicious driving detection, and Emergency Green Wave control." },
    ],
  }),
  component: IncidentsPage,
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

function IncidentsPage() {
  const [greenWaveActive, setGreenWaveActive] = useState(false);
  const [greenWavePath, setGreenWavePath] = useState<[number, number][] | null>(null);

  const incidentsQ = useQuery({
    queryKey: ["incidents-all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("traffic_incidents")
        .select("*")
        .order("timestamp", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data as Incident[];
    },
    refetchInterval: 10000,
  });

  const { corridor } = useCorridor();
  const { activeWave: emergencyWave } = useGreenWave();
  const allIncidents = incidentsQ.data ?? [];
  const incidents = allIncidents.filter((i) => inBbox(i.lat, i.lng, corridor));
  const hazards = incidents.filter(
    (i) => !["suspicious_driving", "green_wave_activated"].includes(i.type),
  );
  const suspicious = incidents.filter((i) => i.type === "suspicious_driving");

  async function activateGreenWave() {
    const path: [number, number][] = [
      [28.6328, 77.2197], // Connaught Place
      [28.6289, 77.2410], // ITO
      [28.6127, 77.2773], // Akshardham
      [28.6089, 77.2952], // Mayur Vihar
      [28.6050, 77.3100],
    ];
    setGreenWaveActive(true);
    setGreenWavePath(path);

    const { error } = await supabase.from("traffic_incidents").insert({
      location: "Connaught Place → Akshardham Corridor",
      lat: 28.6289,
      lng: 77.2410,
      type: "green_wave_activated",
      severity: "high",
    });
    if (error) {
      toast.error("Failed to activate Green Wave", { description: error.message });
      setGreenWaveActive(false);
      return;
    }
    toast.success("EMERGENCY GREEN WAVE ENGAGED", {
      description: "Signal corridor cleared · CP → Akshardham · ETA gain 2m 40s",
    });
    setTimeout(() => {
      setGreenWaveActive(false);
      setGreenWavePath(null);
      toast("Green Wave released", { description: "Signals returned to adaptive control." });
    }, 12000);
  }

  return (
    <div className="absolute inset-0 grid-bg overflow-y-auto p-3">
      <div className="grid gap-3 lg:grid-cols-[1fr_420px]">
        {/* Header + Green Wave */}
        <GlassPanel strong className="lg:col-span-2 p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <h1 className="font-display text-xl font-bold text-foreground text-glow-cyan">
                Incident Management
              </h1>
              <p className="font-display text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                Real-time hazard intelligence · {incidents.length} events on grid
              </p>
            </div>
            <Button
              size="lg"
              onClick={activateGreenWave}
              disabled={greenWaveActive}
              className={`relative h-12 gap-2 font-display tracking-[0.18em] ${
                greenWaveActive
                  ? "bg-[var(--severity-low)] text-background"
                  : "bg-accent text-accent-foreground neon-amber hover:bg-accent/90"
              }`}
            >
              <Siren className={`h-5 w-5 ${greenWaveActive ? "animate-pulse" : ""}`} />
              {greenWaveActive ? "GREEN WAVE ACTIVE" : "EMERGENCY GREEN WAVE"}
              <Zap className="h-4 w-4" />
            </Button>
          </div>
        </GlassPanel>

        {/* Incident tabs */}
        <GlassPanel strong className="overflow-hidden">
          <PanelHeader title="Live Threat Feed" caption="auto-refresh 10s" />
          <Tabs defaultValue="hazards" className="w-full">
            <TabsList className="m-3 grid w-[calc(100%-1.5rem)] grid-cols-2 bg-background/40">
              <TabsTrigger value="hazards" className="font-display text-[11px] tracking-[0.15em] data-[state=active]:bg-primary/15 data-[state=active]:text-primary">
                <AlertTriangle className="mr-1.5 h-3.5 w-3.5" /> Hazards · {hazards.length}
              </TabsTrigger>
              <TabsTrigger value="suspicious" className="font-display text-[11px] tracking-[0.15em] data-[state=active]:bg-accent/15 data-[state=active]:text-accent">
                <ScanEye className="mr-1.5 h-3.5 w-3.5" /> Suspicious · {suspicious.length}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="hazards" className="mt-0 max-h-[60vh] space-y-2 overflow-y-auto p-3 pt-0">
              {hazards.map((i) => <IncidentRow key={i.id} i={i} />)}
              {!hazards.length && <Empty label="No active hazards" />}
            </TabsContent>
            <TabsContent value="suspicious" className="mt-0 max-h-[60vh] space-y-2 overflow-y-auto p-3 pt-0">
              {suspicious.map((i) => <IncidentRow key={i.id} i={i} />)}
              {!suspicious.length && <Empty label="No suspicious patterns flagged" />}
            </TabsContent>
          </Tabs>
        </GlassPanel>

        {/* Mini map preview */}
        <GlassPanel strong className="overflow-hidden">
          <PanelHeader
            title="Corridor Preview"
            caption={greenWaveActive ? "GREEN WAVE LIVE" : "standby"}
            accent={greenWaveActive ? "amber" : "cyan"}
          />
          <div className="h-[420px] w-full">
            <TrafficMap
              hotspots={incidents.filter((i) => i.type !== "green_wave_activated")}
              greenWavePath={greenWavePath}
              emergencyPath={emergencyWave?.path ?? null}
              center={corridor.center}
              zoom={corridor.zoom}
              bbox={corridor.id === "all" ? null : corridor.bbox}
              className="h-full w-full"
            />
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

function IncidentRow({ i }: { i: Incident }) {
  const t = new Date(i.timestamp);
  return (
    <div className="rounded-md border border-[var(--glass-border)] bg-[oklch(0.18_0.025_250/0.7)] p-3 transition hover:border-primary/40">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-display text-[13px] text-foreground">{i.location}</div>
          <div className="mt-0.5 font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {i.type.replace(/_/g, " ")} · {t.toLocaleTimeString("en-GB", { hour12: false })}
          </div>
        </div>
        <SeverityBadge severity={i.severity} />
      </div>
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="grid place-items-center py-10 font-display text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
      {label}
    </div>
  );
}
