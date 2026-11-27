import { cn } from "@/lib/utils";

export function Logo({
  className,
  full = false,
  variant = "light",
}: {
  className?: string;
  full?: boolean;
  variant?: "light" | "dark";
}) {
  return (
    <img
      src={variant === "light" ? "/brand/acticos-sports-events-light.png" : "/brand/acticos-sports-events.png"}
      alt="ACTICOS Sports and Events"
      width={1472}
      height={420}
      className={cn("w-auto select-none object-contain", full ? "h-16" : "h-10 sm:h-12", className)}
      loading="eager"
      decoding="async"
    />
  );
}
