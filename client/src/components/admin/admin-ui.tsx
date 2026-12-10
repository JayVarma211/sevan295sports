import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, CalendarDays } from "lucide-react";
import type { ReactNode } from "react";

import { buttonStyles } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "@/motion";

/* Admin controls share one shape: 8px corners, one hairline, white surface.
   Nothing is a pill except avatars and status dots. */
export const adminFieldClass =
  "h-10 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink";

export const adminSearchClass =
  "h-10 w-full min-w-0 rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink";

export const adminSelectPillClass =
  "h-10 max-w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-ink";

export const adminLabelClass = "mb-1.5 block text-xs font-medium text-ink";

export const adminTextareaClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-ink";

/* One quiet surface. No border, no nested panels. */
export const adminCardClass = "rounded-xl bg-white";

/* Headers are type, not grid: no background band, no rule. */
export const adminTableHeadClass = "text-xs font-medium text-ink-soft";

export function adminFilterTabClass(active: boolean) {
  return cn(
    "inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-medium transition-colors",
    active ? "bg-ink text-white" : "text-ink-soft hover:bg-white hover:text-ink",
  );
}

export function adminButtonStyles(
  options: NonNullable<Parameters<typeof buttonStyles>[0]> = {},
) {
  return buttonStyles({ ...options, className: cn("rounded-lg", options.className) });
}

type AdminDateInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  min?: string;
  max?: string;
};

function formatMonth(value: string) {
  if (!value) return "";
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) return value;
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(
    new Date(year, month - 1, 1),
  );
}

function AdminDateShell({
  id,
  type,
  value,
  onChange,
  display,
  placeholder,
  ariaLabel,
  className,
  required,
  disabled,
  min,
  max,
}: AdminDateInputProps & { type: "date" | "month"; display: string }) {
  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          adminFieldClass,
          "flex items-center justify-between gap-2 pr-2.5 focus-within:border-ink",
          disabled && "opacity-60",
        )}
      >
        <span className={cn("truncate", value ? "text-ink" : "text-ink-soft/60")}>
          {value ? display : placeholder}
        </span>
        <CalendarDays className="h-4 w-4 shrink-0 text-ink-soft" />
      </div>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onClick={(event) => {
          const input = event.currentTarget as HTMLInputElement & { showPicker?: () => void };
          try {
            input.showPicker?.();
          } catch {
            // Browsers may block the picker outside a direct user gesture.
          }
        }}
        aria-label={ariaLabel ?? placeholder}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

export function AdminDateInput(props: AdminDateInputProps) {
  return (
    <AdminDateShell
      {...props}
      type="date"
      display={props.value ? formatDate(props.value) : ""}
      placeholder={props.placeholder ?? "Select date"}
    />
  );
}

export function AdminMonthInput(props: AdminDateInputProps) {
  return (
    <AdminDateShell
      {...props}
      type="month"
      display={formatMonth(props.value)}
      placeholder={props.placeholder ?? "Select month"}
    />
  );
}

export function AdminPageHeader({
  eyebrow = "Management",
  title,
  description,
  actions,
  icon,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-accent/25 text-ink">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-soft">{eyebrow}</p>
          <h1 className="mt-1 break-words font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[28px]">
            {title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>
        </div>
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
  size?: "sm" | "md" | "lg";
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
              "flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_32px_90px_-30px_rgba(10,10,10,0.45)] sm:max-h-[calc(100dvh-3rem)]",
              size === "lg" ? "max-w-3xl" : size === "sm" ? "max-w-xl" : "max-w-2xl",
            )}
          >
            <div className="flex shrink-0 items-start justify-between gap-4 px-6 pb-4 pt-5">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
                  {title}
                </h2>
                {description ? <p className="mt-1 text-xs leading-relaxed text-ink-soft">{description}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-ink"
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
