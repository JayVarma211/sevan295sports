import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export function CricketLoader({
  label = "Loading…",
  className,
  dark = false,
}: {
  label?: string;
  className?: string;
  dark?: boolean;
}) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-loader-bat]", { transformOrigin: "50% 100%" });
        gsap.set("[data-loader-stumps]", { transformOrigin: "50% 100%" });

        const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power2.out" } });
        tl.fromTo(
          "[data-loader-ball]",
          { y: -40, x: -8, scale: 0.8, autoAlpha: 0 },
          { y: 0, x: 0, scale: 1, autoAlpha: 1, duration: 0.45, ease: "bounce.out" },
        )
          .to("[data-loader-bat]", { rotation: -24, duration: 0.16, ease: "power2.in" }, "+=0.05")
          .to("[data-loader-bat]", { rotation: 0, duration: 0.5, ease: "power2.out" }, "+=0.1")
          .to("[data-loader-ball]", { x: 44, y: -24, scale: 0.4, autoAlpha: 0, duration: 0.45, ease: "power2.out" }, "-=0.2")
          .to("[data-loader-stumps]", { rotation: 6, x: 3, duration: 0.1, yoyo: true, repeat: 1 }, "-=0.32")
          .to("[data-loader-shadow]", { scaleX: 0.45, autoAlpha: 0.15, duration: 0.45, yoyo: true, repeat: 1 }, 0)
          .to("[data-loader-ball]", { x: -8, y: -40, scale: 0.8, autoAlpha: 1, duration: 0.01 }, "+=0.2");
      });
      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div ref={scope} className={cn("flex flex-col items-center justify-center gap-4", className)} role="status" aria-label={label}>
      <div className="relative h-24 w-48">
        <span
          data-loader-shadow
          className={cn(
            "absolute bottom-3 left-1/2 h-1.5 w-20 -translate-x-1/2 rounded-full blur-[2px]",
            dark ? "bg-black/60" : "bg-navy-900/20",
          )}
        />
        <span
          className={cn(
            "absolute bottom-4 left-0 h-px w-full",
            dark ? "bg-white/10" : "bg-navy-200",
          )}
        />
        <span
          data-loader-ball
          className="absolute bottom-6 left-12 h-7 w-7 rounded-full shadow-[0_6px_12px_rgba(127,16,19,0.35)] will-change-transform"
          style={{ background: "radial-gradient(circle at 32% 28%, #ffb070, #dc2626 55%, #7f1013)" }}
        >
          <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 rotate-[18deg] bg-white/80" />
          <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 -rotate-[18deg] bg-white/80" />
        </span>
        <span
          data-loader-bat
          className="absolute bottom-4 right-[68px] h-[74px] w-[10px] origin-bottom rounded-full bg-gradient-to-b from-[#f7e2b8] via-[#e2b878] to-[#b77a35] shadow-[0_6px_14px_rgba(13,27,58,0.25)] will-change-transform"
        >
          <span className="absolute -top-3 left-1/2 h-4 w-2 -translate-x-1/2 rounded-sm bg-navy-950" />
        </span>
        <span data-loader-stumps className="absolute bottom-3 right-5 flex origin-bottom items-end gap-1 will-change-transform">
          {[0, 1, 2].map((index) => (
            <span key={index} className={cn("w-1 rounded-full", dark ? "bg-white/75" : "bg-navy-300", index === 1 ? "h-10" : "h-9")} />
          ))}
        </span>
      </div>
      <p className={cn("text-xs font-medium tracking-wide", dark ? "text-white/55" : "text-slate-500")}>{label}</p>
    </div>
  );
}
