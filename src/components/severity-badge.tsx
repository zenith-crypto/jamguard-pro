import { cn } from "@/lib/utils";

const map: Record<string, { label: string; cls: string }> = {
  low: { label: "LOW", cls: "border-[var(--severity-low)]/50 text-[var(--severity-low)] bg-[var(--severity-low)]/10" },
  medium: { label: "MEDIUM", cls: "border-[var(--severity-medium)]/50 text-[var(--severity-medium)] bg-[var(--severity-medium)]/10" },
  high: { label: "HIGH", cls: "border-[var(--severity-high)]/50 text-[var(--severity-high)] bg-[var(--severity-high)]/10" },
  critical: { label: "CRITICAL", cls: "border-[var(--severity-critical)]/60 text-[var(--severity-critical)] bg-[var(--severity-critical)]/15" },
};

export function SeverityBadge({ severity }: { severity: string }) {
  const v = map[severity.toLowerCase()] ?? map.low;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-display text-[10px] tracking-[0.2em]",
        v.cls,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse-soft" />
      {v.label}
    </span>
  );
}

export function severityColor(s: string) {
  const v = (s || "low").toLowerCase();
  if (v === "critical") return "var(--severity-critical)";
  if (v === "high") return "var(--severity-high)";
  if (v === "medium") return "var(--severity-medium)";
  return "var(--severity-low)";
}
