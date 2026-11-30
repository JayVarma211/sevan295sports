import { useCallback, useEffect, useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";

type Mode = "user" | "admin" | "register";

export function AuthSuccessOverlay({
  name,
  mode = "user",
  onComplete,
}: {
  name: string;
  mode?: Mode;
  onComplete: () => void;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    completeRef.current();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(finish, 5200);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
    };
  }, [finish]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const timer = window.setTimeout(finish, 700);
        return () => window.clearTimeout(timer);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-auth-bat]", { transformOrigin: "50% 100%" });
        gsap.set("[data-auth-stumps]", { transformOrigin: "50% 100%" });
        gsap.set("[data-auth-progress]", { transformOrigin: "0% 50%" });

        const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });

        tl.fromTo("[data-auth-backdrop]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28 }, 0)
          .from("[data-auth-logo]", { y: -18, autoAlpha: 0, duration: 0.4 }, 0.1)
          .from("[data-auth-stage]", { scale: 0.9, autoAlpha: 0, duration: 0.5 }, 0.12)
          .fromTo(
            "[data-auth-ball]",
            { x: -120, y: -70, autoAlpha: 0, scale: 0.7 },
            { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: 0.45 },
            0.35,
          )
          .addLabel("hit", 0.95)
          .to("[data-auth-bat]", { rotation: -30, duration: 0.18, ease: "power2.in" }, "hit")
          .to("[data-auth-bat]", { rotation: 0, duration: 0.55, ease: "power2.out" }, "hit+=0.18")
          .to("[data-auth-ball]", { x: 205, y: -92, scale: 0.3, autoAlpha: 0, duration: 0.58, ease: "power2.out" }, "hit+=0.08")
          .to("[data-auth-stumps]", { rotation: 8, x: 6, duration: 0.1, yoyo: true, repeat: 1 }, "hit+=0.28")
          .fromTo(
            "[data-auth-particle]",
            { x: 0, y: 0, autoAlpha: 1, scale: 1 },
            {
              x: () => gsap.utils.random(-170, 170),
              y: () => gsap.utils.random(-120, 40),
              autoAlpha: 0,
              scale: () => gsap.utils.random(0.4, 1.4),
              duration: 0.7,
              stagger: 0.012,
              ease: "power2.out",
            },
            "hit+=0.16",
          )
          .fromTo("[data-auth-welcome]", { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 }, "hit+=0.34")
          .fromTo("[data-auth-progress]", { scaleX: 0 }, { scaleX: 1, duration: 2.1, ease: "power1.inOut" }, 0.5)
          .to({}, { duration: 0.75 })
          .to("[data-auth-backdrop]", { autoAlpha: 0, duration: 0.45, onComplete: finish }, ">");

        return () => {
          tl.kill();
          gsap.set("[data-auth-particle]", { clearProps: "all" });
        };
      });

      return () => mm.revert();
    },
    { scope, dependencies: [finish] },
  );

  const firstName = name.split(" ")[0] || "champion";
  const title = mode === "admin" ? "Welcome to the console" : mode === "register" ? "You're in" : "Welcome back";
  const subtitle =
    mode === "admin" ? "Opening the ACTICOS admin console…" : "Taking you to your dashboard…";

  return (
    <div ref={scope} className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-navy-950 text-white">
      <div data-auth-backdrop className="absolute inset-0">
        <div className="absolute inset-0" style={{ background: "radial-gradient(110% 90% at 50% 0%, #087f8c 0%, #063b45 38%, #031b2b 100%)" }} />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sky-400/15 blur-[100px]" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-flame-500/20 blur-[100px]" />
        <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0.6px,transparent_1px)] [background-size:18px_18px]" />
        <div className="absolute inset-x-0 top-0 h-1.5 bg-white/5">
          <span data-auth-progress className="block h-full origin-left scale-x-0 bg-gradient-to-r from-flame-400 via-flame-500 to-flame-600" />
        </div>
      </div>

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center px-6 text-center">
        <span data-auth-logo className="inline-flex overflow-hidden rounded-xl bg-[#02143a] ring-1 ring-white/10">
          <img src="/brand/acticos-sports-events-light.png" alt="ACTICOS Sports and Events" className="h-12 w-auto object-contain" />
        </span>

        <div data-auth-stage className="relative mt-6 h-52 w-full max-w-[360px]">
          <span className="absolute bottom-4 left-0 h-px w-full bg-white/10" />
          <span className="absolute bottom-3 left-1/2 h-1.5 w-24 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]" />

          <span
            data-auth-ball
            className="absolute bottom-[64px] left-6 h-11 w-11 rounded-full shadow-[0_12px_30px_rgba(0,0,0,0.55),0_0_24px_rgba(248,113,113,0.35)] will-change-transform"
            style={{ background: "radial-gradient(circle at 32% 28%, #ffb070, #dc2626 55%, #7f1013)" }}
          >
            <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 rotate-[18deg] bg-white/80" />
            <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 -rotate-[18deg] bg-white/80" />
          </span>

          <span
            data-auth-bat
            className="absolute bottom-6 right-[98px] h-[150px] w-[18px] origin-bottom rounded-full bg-gradient-to-b from-[#f7e2b8] via-[#e2b878] to-[#b77a35] shadow-[0_14px_30px_rgba(0,0,0,0.4)] will-change-transform"
          >
            <span className="absolute -top-6 left-1/2 h-8 w-3 -translate-x-1/2 rounded-sm bg-navy-950 ring-1 ring-white/10" />
            <span className="absolute bottom-10 left-1/2 h-10 w-[14px] -translate-x-1/2 rounded-md bg-navy-900/70 ring-1 ring-flame-400/30" />
          </span>

          <span data-auth-stumps className="absolute bottom-4 right-6 flex origin-bottom items-end gap-1.5 will-change-transform">
            {[0, 1, 2].map((index) => (
              <span key={index} className={cnBar(index)} />
            ))}
            <span className="absolute -top-1 left-0 h-1 w-full rounded-full bg-white/70" />
          </span>

          {Array.from({ length: 16 }).map((_, index) => (
            <span
              key={index}
              data-auth-particle
              className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-flame-400/80 will-change-transform"
            />
          ))}
        </div>

        <div data-auth-welcome>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.28em] text-flame-300">{title}</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">
            {firstName}
          </h2>
          <p className="mt-3 text-sm text-white/55">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

function cnBar(index: number) {
  const heights = ["h-12", "h-14", "h-12"];
  return `w-1.5 rounded-full bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.15)] ${heights[index]}`;
}
