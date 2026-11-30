import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "outline" | "white" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:pointer-events-none disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-flame-500 text-navy-950 shadow-[0_14px_34px_-14px_rgba(126,217,87,0.65)] hover:bg-flame-600 hover:shadow-[0_0_30px_rgba(126,217,87,0.24)] active:translate-y-px",
  outline:
    "border border-aqua/60 bg-white/5 text-white backdrop-blur hover:border-aqua hover:bg-aqua/10",
  white: "bg-white text-navy-900 shadow-lg shadow-navy-950/10 hover:bg-navy-50 active:translate-y-px",
  ghost: "text-white/80 hover:bg-white/10 hover:text-white",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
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
