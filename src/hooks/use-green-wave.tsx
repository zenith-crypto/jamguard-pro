import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Hospital } from "@/lib/hospitals";
import { useAuth } from "@/hooks/use-auth";

export type ActiveGreenWave = {
  id: string;
  destination_hospital: string;
  dest_lat: number;
  dest_lng: number;
  origin_lat: number;
  origin_lng: number;
  path: [number, number][];
  status: string;
  activated_at: string;
  ended_at: string | null;
};

type Ctx = {
  activeWave: ActiveGreenWave | null;
  loading: boolean;
  activate: (args: { origin: [number, number]; hospital: Hospital }) => Promise<ActiveGreenWave | null>;
  release: () => Promise<void>;
};

const GreenWaveContext = createContext<Ctx>({
  activeWave: null,
  loading: false,
  activate: async () => null,
  release: async () => {},
});

function rowToWave(row: Record<string, unknown>): ActiveGreenWave {
  const rawPath = row.path;
  let path: [number, number][] = [];
  if (Array.isArray(rawPath)) {
    path = (rawPath as unknown[])
      .filter((p): p is [number, number] => Array.isArray(p) && p.length === 2)
      .map((p) => [Number(p[0]), Number(p[1])]);
  }
  return {
    id: String(row.id),
    destination_hospital: String(row.destination_hospital ?? ""),
    dest_lat: Number(row.dest_lat),
    dest_lng: Number(row.dest_lng),
    origin_lat: Number(row.origin_lat),
    origin_lng: Number(row.origin_lng),
    path,
    status: String(row.status ?? "active"),
    activated_at: String(row.activated_at ?? new Date().toISOString()),
    ended_at: row.ended_at ? String(row.ended_at) : null,
  };
}

export function GreenWaveProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [activeWave, setActiveWave] = useState<ActiveGreenWave | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data } = await supabase
      .from("active_green_waves")
      .select("*")
      .eq("status", "active")
      .order("activated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setActiveWave(data ? rowToWave(data as Record<string, unknown>) : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const channel = supabase
      .channel("active_green_waves_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "active_green_waves" },
        () => {
          refresh();
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const activate = useCallback<Ctx["activate"]>(
    async ({ origin, hospital }) => {
      const path: [number, number][] = [
        origin,
        [(origin[0] * 2 + hospital.lat) / 3, (origin[1] * 2 + hospital.lng) / 3],
        [(origin[0] + hospital.lat * 2) / 3, (origin[1] + hospital.lng * 2) / 3],
        [hospital.lat, hospital.lng],
      ];
      const { data, error } = await supabase
        .from("active_green_waves")
        .insert({
          destination_hospital: hospital.name,
          dest_lat: hospital.lat,
          dest_lng: hospital.lng,
          origin_lat: origin[0],
          origin_lng: origin[1],
          path: path as unknown as never,
          status: "active",
          activated_by: user?.id ?? null,
        })
        .select()
        .single();
      if (error || !data) {
        throw error ?? new Error("Failed to activate green wave");
      }
      const wave = rowToWave(data as Record<string, unknown>);
      setActiveWave(wave);
      return wave;
    },
    [user?.id],
  );

  const release = useCallback(async () => {
    if (!activeWave) return;
    const { error } = await supabase
      .from("active_green_waves")
      .update({ status: "ended", ended_at: new Date().toISOString() })
      .eq("id", activeWave.id);
    if (error) throw error;
    setActiveWave(null);
  }, [activeWave]);

  const value = useMemo(
    () => ({ activeWave, loading, activate, release }),
    [activeWave, loading, activate, release],
  );

  return <GreenWaveContext.Provider value={value}>{children}</GreenWaveContext.Provider>;
}

export function useGreenWave() {
  return useContext(GreenWaveContext);
}
