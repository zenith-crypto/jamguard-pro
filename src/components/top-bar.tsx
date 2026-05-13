import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Cpu, Wifi, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { CorridorSelector } from "@/components/corridor-selector";
import { EmergencyMode } from "@/components/emergency-mode";

export function TopBar() {
  const [now, setNow] = useState<Date | null>(null);
  const { user, isAdmin, signOut } = useAuth();

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = now ? now.toLocaleTimeString("en-GB", { hour12: false }) : "--:--:--";
  const date = now
    ? now.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <header className="relative z-30 flex h-12 items-center gap-3 border-b border-[var(--glass-border)] bg-[oklch(0.14_0.02_250/0.7)] backdrop-blur-xl px-3">
      <SidebarTrigger className="text-primary hover:bg-primary/10" />
      <div className="hidden font-display text-[11px] uppercase tracking-[0.3em] text-muted-foreground md:block">
        Sector · Delhi NCR Metro Grid
      </div>
      <CorridorSelector className="ml-1" />
      <EmergencyMode />
      <div className="ml-auto flex items-center gap-3 font-display text-[11px]">
        <div className="hidden items-center gap-1.5 text-muted-foreground sm:flex">
          <Wifi className="h-3.5 w-3.5 text-primary" />
          <span>UPLINK 1.2 Gb/s</span>
        </div>
        <div className="hidden items-center gap-1.5 text-muted-foreground md:flex">
          <Cpu className="h-3.5 w-3.5 text-accent" />
          <span>ST-GNN INFER 42ms</span>
        </div>
        <div
          className="rounded-md border border-[var(--glass-border)] bg-background/40 px-2 py-1 text-foreground"
          suppressHydrationWarning
        >
          <span className="text-glow-cyan" suppressHydrationWarning>{time}</span>
          <span className="mx-2 text-muted-foreground">·</span>
          <span className="text-muted-foreground" suppressHydrationWarning>{date}</span>
        </div>
        {user ? (
          <div className="flex items-center gap-2">
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-2 py-1 text-accent">
                <ShieldCheck className="h-3 w-3" /> ADMIN
              </span>
            )}
            <button
              onClick={() => signOut()}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--glass-border)] bg-background/40 px-2 py-1 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-3 w-3" /> Sign out
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="inline-flex items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-primary hover:bg-primary/20"
          >
            <LogIn className="h-3 w-3" /> Sign in
          </Link>
        )}
      </div>
    </header>
  );
}

