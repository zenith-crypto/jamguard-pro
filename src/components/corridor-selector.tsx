import { MapPin } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CORRIDORS } from "@/lib/corridors";
import { useCorridor } from "@/hooks/use-corridor";

export function CorridorSelector({ className }: { className?: string }) {
  const { corridor, setCorridorId } = useCorridor();
  return (
    <div className={className}>
      <Select value={corridor.id} onValueChange={setCorridorId}>
        <SelectTrigger
          aria-label="Select Delhi NCR corridor"
          className="h-7 gap-1.5 border-primary/40 bg-primary/10 px-2 font-display text-[11px] uppercase tracking-[0.2em] text-primary hover:bg-primary/20 focus:ring-1 focus:ring-primary/40"
        >
          <MapPin className="h-3 w-3" />
          <SelectValue placeholder="Corridor" />
        </SelectTrigger>
        <SelectContent className="border-[var(--glass-border)] bg-[oklch(0.14_0.02_250/0.98)] backdrop-blur-xl">
          {CORRIDORS.map((c) => (
            <SelectItem
              key={c.id}
              value={c.id}
              className="font-display text-[12px] tracking-[0.05em] text-foreground focus:bg-primary/15 focus:text-primary"
            >
              <span className="text-muted-foreground mr-2 text-[10px] uppercase tracking-[0.2em]">
                {c.short}
              </span>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
