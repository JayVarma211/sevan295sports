import { X } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const adminFieldClass =
  "h-11 w-full rounded-xl border border-navy-200 bg-white px-3.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100";

export const adminLabelClass = "mb-1.5 block text-xs font-semibold text-navy-800";

export const adminTextareaClass =
  "w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100";

export const adminCardClass =
  "rounded-2xl border border-navy-100 bg-white shadow-[0_12px_30px_-24px_rgba(13,27,58,0.4)]";

export function AdminPageHeader({
  eyebrow = "Management",
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-flame-600">{eyebrow}</p>
        <h1 className="mt-2 font-display text-4xl font-bold leading-none text-navy-900 sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function AdminModal({
  open,
  title,
  description,
  onClose,
  children,
  size = "md",
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg";
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-navy-950/60 p-4 backdrop-blur-sm sm:items-center">
      <div
        className={cn(
          "my-8 w-full rounded-2xl bg-white shadow-2xl ring-1 ring-navy-950/10",
          size === "lg" ? "max-w-3xl" : "max-w-2xl",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-navy-100 p-5">
          <div>
            <h2 className="font-display text-2xl font-bold leading-none text-navy-900">{title}</h2>
            {description ? <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-navy-50 hover:text-navy-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[calc(100dvh-220px)] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
