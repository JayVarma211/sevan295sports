import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "accent" | "outline" | "outline-dark" | "white" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const base =
  "group/button relative inline-flex max-w-full items-center justify-center gap-2 overflow-hidden rounded-full text-center font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-55 active:scale-[0.98]";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white hover:bg-accent hover:text-ink",
  accent: "bg-accent text-ink hover:bg-accent-dark",
  outline: "border border-line bg-white text-ink hover:border-ink/35 hover:bg-surface",
  "outline-dark": "border border-white/20 bg-white/[0.05] text-white hover:border-white/40 hover:bg-white/[0.12]",
  white: "bg-white text-ink hover:bg-accent hover:text-ink",
  ghost: "text-ink hover:bg-surface",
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
