import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  dark = false,
  id,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  dark?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <div
      data-reveal
      className={cn(
        "mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div>
        <p
          className={cn(
            "inline-flex items-center gap-2 text-xs font-semibold",
            dark ? "text-flame-300" : "text-brand-700",
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              dark ? "bg-flame-400" : "bg-brand-600",
            )}
          />
          {eyebrow}
        </p>
        <h2
          id={id}
          className={cn(
            "mt-2 font-display text-[30px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[40px]",
            dark ? "text-white" : "text-navy-950",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className={cn("mt-3 max-w-2xl text-sm leading-7", dark ? "text-slate-300" : "text-slate-600")}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
