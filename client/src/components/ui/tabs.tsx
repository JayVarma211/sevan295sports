import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

export type TabItem<T extends string> = {
  id: T;
  label: string;
  count?: number;
};

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  layoutId = "tabs-indicator",
  variant = "pill",
  className,
}: {
  items: readonly TabItem<T>[] | readonly T[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  variant?: "pill" | "underline";
  className?: string;
}) {
  const normalized: TabItem<T>[] = items.map((item) =>
    typeof item === "string" ? { id: item as T, label: item } : (item as TabItem<T>),
  );

  if (variant === "underline") {
    return (
      <div className={cn("flex items-center gap-1 overflow-x-auto border-b border-line", className)} role="tablist">
        {normalized.map((item) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={cn(
                "relative shrink-0 px-4 py-3 text-sm font-semibold transition-colors",
                active ? "text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              <span className="inline-flex items-center gap-2">
                {item.label}
                {item.count !== undefined ? (
                  <span className="tabular-nums text-xs text-ink-soft">({item.count})</span>
                ) : null}
              </span>
              {active ? (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-ink"
                />
              ) : null}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn("inline-flex flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-1", className)}
      role="tablist"
    >
      {normalized.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
              active ? "text-white" : "text-ink-soft hover:text-ink",
            )}
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-ink"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.label}
              {item.count !== undefined ? (
                <span className={cn("tabular-nums text-xs", active ? "text-accent" : "text-ink-soft")}>
                  {item.count}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
