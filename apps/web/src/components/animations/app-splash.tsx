import { useEffect, useRef, useState } from "react";

import { CricketLoader } from "@/components/animations/cricket-loader";
import { gsap, useGSAP } from "@/lib/gsap";

function alreadyShown(): boolean {
  try {
    return sessionStorage.getItem("seven295.splash") === "1";
  } catch {
    return false;
  }
}

export function AppSplash() {
  const [visible, setVisible] = useState(() => !alreadyShown());
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  useGSAP(
    () => {
      if (!visible) return;
      try {
        sessionStorage.setItem("seven295.splash", "1");
      } catch {
        // Session storage can be unavailable in private modes.
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const timer = window.setTimeout(() => setVisible(false), 450);
        return () => window.clearTimeout(timer);
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
        tl.from("[data-splash-logo]", { y: -14, autoAlpha: 0, duration: 0.4 })
          .from("[data-splash-loader]", { autoAlpha: 0, scale: 0.96, duration: 0.45 }, "-=0.15")
          .to("[data-splash-logo]", { autoAlpha: 0, y: -10, duration: 0.3 }, "+=0.85")
          .to("[data-splash-loader]", { autoAlpha: 0, duration: 0.3 }, "<")
          .to(scope.current, { autoAlpha: 0, duration: 0.4, onComplete: () => setVisible(false) }, "<+=0.18");
        return () => tl.kill();
      });

      return () => mm.revert();
    },
    { scope, dependencies: [visible] },
  );

  if (!visible) return null;

  return (
    <div ref={scope} className="fixed inset-0 z-[110] grid place-items-center bg-navy-950">
      <div className="flex flex-col items-center gap-6">
        <span data-splash-logo className="inline-flex overflow-hidden rounded-xl bg-[#02143a] ring-1 ring-white/10">
          <img src="/brand/acticos-sports-events-light.png" alt="ACTICOS Sports and Events" className="h-14 w-auto object-contain" />
        </span>
        <div data-splash-loader>
          <CricketLoader dark label="Warming up the pitch…" />
        </div>
      </div>
    </div>
  );
}
