import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-flame-500" />
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.08] tracking-[-0.025em] text-navy-950 sm:text-[38px]">
          {title}
        </h2>
        {description ? <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
