import { useState } from "react";
import { Siren, Zap, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useCorridor } from "@/hooks/use-corridor";
import { useGreenWave } from "@/hooks/use-green-wave";
import { HOSPITALS, getHospital } from "@/lib/hospitals";
import { cn } from "@/lib/utils";

export function EmergencyMode() {
  const { isAdmin } = useAuth();
  const { corridor } = useCorridor();
  const { activeWave, activate, release } = useGreenWave();
  const [open, setOpen] = useState(false);
  const [hospitalId, setHospitalId] = useState<string>(HOSPITALS[0].id);
  const [busy, setBusy] = useState(false);

  const isActive = !!activeWave;

  async function handleActivate() {
    const hospital = getHospital(hospitalId);
    if (!hospital) return;
    setBusy(true);
    try {
      await activate({ origin: corridor.center, hospital });
      toast.success("Signal Preemption Active: Priority Routing Enabled", {
        description: `Corridor cleared → ${hospital.name}`,
      });
      setOpen(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to engage emergency mode";
      toast.error("Emergency activation failed", {
        description: isAdmin ? message : "Admin role required to engage signal preemption.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleRelease() {
    setBusy(true);
    try {
      await release();
      toast("Green Wave released", {
        description: "Signals returned to adaptive control.",
      });
      setOpen(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to release";
      toast.error("Release failed", { description: message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "relative inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-display text-[11px] uppercase tracking-[0.18em] transition",
          isActive
            ? "border-[var(--severity-critical)]/60 bg-[var(--severity-critical)]/15 text-[var(--severity-critical)]"
            : "border-primary/50 bg-primary/10 text-primary hover:bg-primary/20",
        )}
        aria-label={isActive ? "Release emergency mode" : "Engage emergency mode"}
      >
        {isActive && (
          <span className="absolute -left-1 -top-1 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--severity-critical)] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--severity-critical)]" />
          </span>
        )}
        <Siren className={cn("h-3.5 w-3.5", isActive && "animate-pulse")} />
        {isActive ? "EMERGENCY ACTIVE" : "EMERGENCY MODE"}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-background/95 border-[var(--glass-border)] backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="font-display tracking-[0.15em] text-foreground flex items-center gap-2">
              <Siren className="h-5 w-5 text-[var(--severity-critical)]" />
              {isActive ? "EMERGENCY GREEN WAVE LIVE" : "ENGAGE EMERGENCY GREEN WAVE"}
            </DialogTitle>
            <DialogDescription className="font-display text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
              {isActive
                ? `Active corridor → ${activeWave?.destination_hospital}`
                : "Select destination hospital. Signal preemption will be broadcast to all junctions on the route."}
            </DialogDescription>
          </DialogHeader>

          {!isActive && (
            <div className="space-y-3 py-2">
              <label className="font-display text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Destination Hospital
              </label>
              <Select value={hospitalId} onValueChange={setHospitalId}>
                <SelectTrigger className="bg-background/60 border-[var(--glass-border)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HOSPITALS.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      {h.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="rounded-md border border-[var(--glass-border)] bg-background/40 px-3 py-2 font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Origin · {corridor.short} · {corridor.center[0].toFixed(3)}, {corridor.center[1].toFixed(3)}
              </div>
              {!isAdmin && (
                <div className="rounded-md border border-accent/40 bg-accent/10 px-3 py-2 font-display text-[10px] uppercase tracking-[0.2em] text-accent">
                  Admin role required to broadcast preemption.
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-2">
            {isActive ? (
              <Button
                onClick={handleRelease}
                disabled={busy}
                variant="outline"
                className="font-display tracking-[0.15em]"
              >
                <X className="h-4 w-4" /> RELEASE GREEN WAVE
              </Button>
            ) : (
              <Button
                onClick={handleActivate}
                disabled={busy || !isAdmin}
                className="bg-[var(--severity-critical)] text-background hover:bg-[var(--severity-critical)]/90 font-display tracking-[0.15em]"
              >
                <Zap className="h-4 w-4" /> ENGAGE PREEMPTION
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
