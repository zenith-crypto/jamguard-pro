import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function GlassPanel({
  children,
  className,
  strong = false,
}: {
  children: ReactNode;
  className?: string;
  strong?: boolean;
}) {
  return (
    <div className={cn(strong ? "glass-strong" : "glass", "relative", className)}>
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  caption,
  right,
  accent = "cyan",
}: {
  title: string;
  caption?: string;
  right?: ReactNode;
  accent?: "cyan" | "amber";
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[var(--glass-border)] px-4 py-2.5">
      <div
        className={cn(
          "h-2 w-2 rounded-full animate-pulse-soft",
          accent === "cyan" ? "bg-primary" : "bg-accent",
        )}
      />
      <div className="flex-1">
        <div className="font-display text-[11px] uppercase tracking-[0.25em] text-foreground/90">
          {title}
        </div>
        {caption ? (
          <div className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {caption}
          </div>
        ) : null}
      </div>
      {right}
    </div>
  );
}
