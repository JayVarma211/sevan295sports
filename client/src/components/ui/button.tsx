import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "outline" | "white" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const base =
  "group/button relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 disabled:pointer-events-none disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-flame-400 text-navy-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_1px_2px_rgba(4,18,46,0.12)] hover:bg-flame-300 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_16px_-4px_rgba(183,242,77,0.5)] active:scale-[0.97]",
  outline:
    "border border-white/20 bg-white/[0.06] text-white backdrop-blur-sm hover:border-white/35 hover:bg-white/[0.12] active:scale-[0.97]",
  white:
    "bg-white text-navy-950 shadow-[0_1px_3px_rgba(4,18,46,0.08)] ring-1 ring-navy-950/5 hover:bg-slate-50 active:scale-[0.97]",
  ghost: "text-white/80 hover:bg-white/10 hover:text-white active:scale-[0.98]",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return <button className={buttonStyles({ variant, size, className })} {...props} />;
}
