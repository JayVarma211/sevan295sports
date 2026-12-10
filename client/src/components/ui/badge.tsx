import { cn } from "@/lib/utils";

type StatusKind = "upcoming" | "completed" | string;

export function StatusBadge({
  status,
  dark = false,
  className,
}: {
  status: StatusKind;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block text-[11px] font-bold uppercase tracking-[0.16em]",
        dark ? "text-accent" : "text-ink-soft",
        className,
      )}
    >
      {status}
    </span>
  );
}
