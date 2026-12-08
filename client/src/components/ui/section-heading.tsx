import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
  align = "left",
  dark = false,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <p
            className={cn(
              "inline-flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em]",
              dark ? "text-accent" : "text-ink-soft",
            )}
          >
            <span
              aria-hidden
              className={cn("inline-block h-[2px] w-4 rounded-full", dark ? "bg-accent" : "bg-ink")}
            />
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "mt-2.5 text-balance font-display text-[30px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[42px]",
            dark ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-3.5 text-sm leading-relaxed sm:text-base",
              dark ? "text-white/70" : "text-ink-soft",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
