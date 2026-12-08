import { cn } from "@/lib/utils";

/**
 * Renders an Acti* business vertical wordmark: "Acti" in ink and the suffix
 * (CAST, SCORE, EVENTS, SPORTS) in lime green. Pass prefixClassName="text-white"
 * on dark surfaces.
 */
export function BusinessWordmark({
  name,
  className,
  prefixClassName,
  suffixClassName,
}: {
  name: string;
  className?: string;
  prefixClassName?: string;
  suffixClassName?: string;
}) {
  const suffix = name.startsWith("Acti") ? name.slice(4) : name;
  const prefix = name.startsWith("Acti") ? "Acti" : "";

  return (
    <span className={cn("font-display font-extrabold tracking-[-0.02em]", className)}>
      <span className={cn("text-ink", prefixClassName)}>{prefix}</span>
      <span className={cn("text-flame-600", suffixClassName)}>{suffix}</span>
    </span>
  );
}
