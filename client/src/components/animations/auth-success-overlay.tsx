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
    const timer = window.setTimeout(finish, 4200);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
    };
  }, [finish]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const timer = window.setTimeout(finish, 500);
        return () => window.clearTimeout(timer);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-auth-bat]", { transformOrigin: "50% 100%" });
        gsap.set("[data-auth-stumps]", { transformOrigin: "50% 100%" });
        gsap.set("[data-auth-progress]", { transformOrigin: "0% 50%" });

        const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });

        tl.fromTo("[data-auth-backdrop]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0)
          .from("[data-auth-logo]", { y: -16, autoAlpha: 0, duration: 0.35 }, 0.08)
          .from("[data-auth-stage]", { scale: 0.92, autoAlpha: 0, duration: 0.45 }, 0.1)
          .fromTo(
            "[data-auth-ball]",
            { x: -120, y: -70, autoAlpha: 0, scale: 0.7 },
            { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: 0.42 },
            0.3,
          )
          .addLabel("hit", 0.85)
          .to("[data-auth-bat]", { rotation: -30, duration: 0.16, ease: "power2.in" }, "hit")
          .to("[data-auth-bat]", { rotation: 0, duration: 0.5, ease: "power2.out" }, "hit+=0.16")
          .to("[data-auth-ball]", { x: 200, y: -88, scale: 0.3, autoAlpha: 0, duration: 0.52, ease: "power2.out" }, "hit+=0.08")
          .to("[data-auth-stumps]", { rotation: 8, x: 6, duration: 0.1, yoyo: true, repeat: 1 }, "hit+=0.24")
          .fromTo(
            "[data-auth-particle]",
            { x: 0, y: 0, autoAlpha: 1, scale: 1 },
            {
              x: () => gsap.utils.random(-160, 160),
              y: () => gsap.utils.random(-110, 35),
              autoAlpha: 0,
              scale: () => gsap.utils.random(0.4, 1.4),
              duration: 0.65,
              stagger: 0.012,
              ease: "power2.out",
            },
            "hit+=0.14",
          )
          .fromTo("[data-auth-welcome]", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45 }, "hit+=0.3")
          .fromTo("[data-auth-progress]", { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: "power1.inOut" }, 0.45)
          .to({}, { duration: 0.5 })
          .to("[data-auth-backdrop]", { autoAlpha: 0, duration: 0.4, onComplete: finish }, ">");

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
    mode === "admin"
      ? "Opening the ACTICOS admin console…"
      : mode === "register"
        ? "Your digital ID is ready…"
        : "Taking you to your dashboard…";

  return (
    <div ref={scope} className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-ink text-white">
      <div data-auth-backdrop className="absolute inset-0 bg-ink">
        <div className="absolute inset-x-0 top-0 h-1 bg-white/10">
          <span data-auth-progress className="block h-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center px-6 text-center">
        <span data-auth-logo className="inline-flex overflow-hidden rounded-xl border border-white/15 bg-black/50 p-2">
          <img src="/brand/acticos-sports-events-light.png" alt="ACTICOS Sports and Events" className="h-10 w-auto object-contain" />
        </span>

        <div data-auth-stage className="relative mt-6 h-52 w-full max-w-[360px]">
          <span className="absolute bottom-4 left-0 h-px w-full bg-white/15" />

          <span
            data-auth-ball
            className="absolute bottom-[64px] left-6 h-10 w-10 rounded-full bg-accent will-change-transform"
          />

          <span
            data-auth-bat
            className="absolute bottom-6 right-[98px] h-[145px] w-[16px] origin-bottom rounded-full bg-white will-change-transform"
          >
            <span className="absolute -top-6 left-1/2 h-8 w-2.5 -translate-x-1/2 rounded-sm bg-accent" />
          </span>

          <span data-auth-stumps className="absolute bottom-4 right-6 flex origin-bottom items-end gap-1.5 will-change-transform">
            {[0, 1, 2].map((index) => (
              <span key={index} className={cnBar(index)} />
            ))}
            <span className="absolute -top-1 left-0 h-1 w-full rounded-full bg-accent" />
          </span>

          {Array.from({ length: 14 }).map((_, index) => (
            <span
              key={index}
              data-auth-particle
              className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-accent will-change-transform"
            />
          ))}
        </div>

        <div data-auth-welcome>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.28em] text-accent">{title}</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">
            {firstName}
          </h2>
          <p className="mt-3 text-sm text-white/60">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

function cnBar(index: number) {
  const heights = ["h-12", "h-14", "h-12"];
  return `w-1.5 rounded-full bg-white/85 ${heights[index]}`;
}
