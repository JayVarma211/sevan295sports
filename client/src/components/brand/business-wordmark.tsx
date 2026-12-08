import { cn } from "@/lib/utils";

/**
 * Renders an Acti* business vertical wordmark: "Acti" in lime green and the
 * suffix (CAST, SCORE, EVENTS, SPORTS) in black on light surfaces.
 */
export function BusinessWordmark({
  name,
  className,
  suffixClassName,
}: {
  name: string;
  className?: string;
  suffixClassName?: string;
}) {
  const suffix = name.startsWith("Acti") ? name.slice(4) : name;
  const prefix = name.startsWith("Acti") ? "Acti" : "";

  return (
    <span className={cn("font-display font-extrabold tracking-[-0.02em]", className)}>
      <span className="text-flame-600">{prefix}</span>
      <span className={cn("text-ink", suffixClassName)}>{suffix}</span>
    </span>
  );
}
