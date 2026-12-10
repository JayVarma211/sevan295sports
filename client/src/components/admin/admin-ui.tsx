import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "@/motion";

export const adminFieldClass =
  "h-10 w-full min-w-0 rounded-xl border border-line bg-surface px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink focus:bg-white";

export const adminSearchClass =
  "h-10 w-full min-w-0 rounded-full border border-line bg-white pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink";

export const adminSelectPillClass =
  "h-10 max-w-full rounded-full border border-line bg-white px-4 text-sm text-ink outline-none transition-colors focus:border-ink";

export const adminLabelClass = "mb-1.5 block text-xs font-semibold text-ink";

export const adminTextareaClass =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink focus:bg-white";

export const adminCardClass =
  "rounded-2xl border border-line bg-white";

export const adminTableHeadClass =
  "border-b border-line bg-surface text-[11px] font-bold uppercase tracking-[0.12em] text-ink-soft";

export function adminFilterTabClass(active: boolean) {
  return cn(
    "inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold transition-colors",
    active
      ? "bg-ink text-white"
      : "border border-line bg-white text-ink-soft hover:border-ink hover:text-ink",
  );
}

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
    <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-soft">
          {eyebrow}
        </p>
        <h1 className="mt-1.5 break-words font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div> : null}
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
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className={cn(
              "flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_32px_90px_-30px_rgba(10,10,10,0.45)] sm:max-h-[calc(100dvh-3rem)]",
              size === "lg" ? "max-w-3xl" : "max-w-2xl",
            )}
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line bg-surface px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
                  {title}
                </h2>
                {description ? <p className="mt-1 text-xs leading-relaxed text-ink-soft">{description}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-soft transition hover:border-ink hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
