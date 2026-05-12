import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ALL_NCR, getCorridor, type Corridor } from "@/lib/corridors";

type Ctx = {
  corridor: Corridor;
  setCorridorId: (id: string) => void;
};

const CorridorContext = createContext<Ctx>({
  corridor: ALL_NCR,
  setCorridorId: () => {},
});

const STORAGE_KEY = "justjam.corridor";

export function CorridorProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string>(ALL_NCR.id);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) setId(saved);
  }, []);

  function setCorridorId(next: string) {
    setId(next);
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, next);
  }

  return (
    <CorridorContext.Provider value={{ corridor: getCorridor(id), setCorridorId }}>
      {children}
    </CorridorContext.Provider>
  );
}

export function useCorridor() {
  return useContext(CorridorContext);
}
