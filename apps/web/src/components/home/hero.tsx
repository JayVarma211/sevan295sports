import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play, Radio } from "lucide-react";
import { Link } from "react-router-dom";

import { HeroArt } from "@/components/home/hero-art";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const highlightTaglines = ["Organize Tournaments", "Track Live Scores", "Follow Your Teams"];

export function Hero() {
  const scope = useRef<HTMLElement>(null);
  const [allowVideo, setAllowVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string; addEventListener?: (type: string, listener: () => void) => void; removeEventListener?: (type: string, listener: () => void) => void };
      }
    ).connection;

    const update = () => {
      const slowNetwork =
        Boolean(connection?.saveData) ||
        connection?.effectiveType === "slow-2g" ||
        connection?.effectiveType === "2g";
      const next = !slowNetwork;
      setAllowVideo(next);
      if (!next) setVideoReady(false);
    };

    update();
    connection?.addEventListener?.("change", update);
    return () => connection?.removeEventListener?.("change", update);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-hero-bat]", { transformOrigin: "50% 86%" });
        gsap.set("[data-hero-stumps]", { transformOrigin: "50% 100%" });

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-hero-eyebrow]", { y: 18, autoAlpha: 0, duration: 0.5 })
          .from("[data-hero-title]", { y: 34, autoAlpha: 0, duration: 0.8 }, "-=0.2")
          .from("[data-hero-subtitle]", { y: 24, autoAlpha: 0, duration: 0.6 }, "-=0.4")
          .from("[data-hero-tagline]", { y: 16, autoAlpha: 0, duration: 0.5 }, "-=0.35")
          .from("[data-hero-cta]", { y: 18, autoAlpha: 0, duration: 0.5 }, "-=0.3")
          .from("[data-hero-meta]", { y: 12, autoAlpha: 0, duration: 0.45 }, "-=0.25")
          .from("[data-hero-bat]", { autoAlpha: 0, y: 40, duration: 0.8 }, "-=0.75")
          .from("[data-hero-stumps]", { autoAlpha: 0, y: 26, duration: 0.6 }, "-=0.55")
          .fromTo(
            "[data-hero-ball]",
            { autoAlpha: 0, scale: 0.4, x: -70, y: -50 },
            { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.55, ease: "back.out(1.5)" },
            "-=0.45",
          )
          .addLabel("swing")
          .to("[data-hero-bat]", { rotation: -8, duration: 0.22, ease: "power2.in" }, "swing")
          .to("[data-hero-bat]", { rotation: 0, duration: 0.9, ease: "elastic.out(1,0.4)" }, "swing+=0.2")
          .to("[data-hero-ball]", { x: 120, y: -40, rotation: 480, duration: 0.9, ease: "power2.out" }, "swing+=0.12")
          .to("[data-hero-stumps]", { rotation: 4, duration: 0.1, yoyo: true, repeat: 1 }, "swing+=0.35")
          .to("[data-hero-ball]", { autoAlpha: 0, duration: 0.15 }, "+=0.35")
          .to("[data-hero-ball]", { x: 0, y: 0, rotation: 0, duration: 0.01 })
          .to("[data-hero-ball]", { autoAlpha: 1, duration: 0.3 });

        gsap.to("[data-hero-ball]", {
          y: -14,
          rotation: 360,
          duration: 5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 5,
        });
        gsap.to("[data-hero-bat]", {
          rotation: 2.5,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 5,
        });
        gsap.to("[data-hero-light]", {
          opacity: 0.65,
          duration: 1.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          stagger: { each: 0.18, from: "random" },
        });
        gsap.to("[data-hero-art]", {
          yPercent: 5,
          scale: 1.05,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        return () => {
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <section ref={scope} className="relative isolate overflow-hidden bg-ink">
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700",
          videoReady ? "opacity-0" : "opacity-100",
        )}
      >
        <HeroArt />
      </div>

      {allowVideo ? (
        <video
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000",
            videoReady ? "opacity-85" : "opacity-0",
          )}
          style={{
            objectPosition: "68% center",
            maskImage: "linear-gradient(to right, transparent 8%, black 42%)",
            WebkitMaskImage: "linear-gradient(to right, transparent 8%, black 42%)",
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
      ) : null}

      <div className="absolute inset-0 bg-[linear-gradient(90deg,#031B2B_0%,rgba(3,27,43,0.94)_36%,rgba(3,27,43,0.58)_72%,rgba(3,27,43,0.16)_100%)]" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,rgba(24,199,232,0.12),transparent_34%),radial-gradient(circle_at_26%_82%,rgba(42,153,39,0.13),transparent_36%)]" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-ink via-ink/65 to-transparent" aria-hidden />

      <div data-hero-ball className="pointer-events-none absolute left-[57%] top-[20%] z-[5] hidden will-change-transform xl:block" aria-hidden>
        <div
          className="relative h-14 w-14 rounded-full shadow-[0_20px_45px_rgba(0,0,0,0.55),0_0_34px_rgba(24,199,232,0.42)]"
          style={{ background: "radial-gradient(circle at 32% 28%, #ffb070, #dc2626 55%, #7f1013)" }}
        >
          <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 rotate-[18deg] bg-white/80" />
          <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 -rotate-[18deg] bg-white/80" />
        </div>
      </div>

      <Container className="relative z-10">
        <div className="max-w-[760px] pb-32 pt-14 sm:pt-16 lg:pb-40 lg:pt-20">
          <p data-hero-eyebrow className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-bold uppercase tracking-[0.32em] text-white/80 sm:text-[13px]">
            <span>Play</span>
            <span className="h-1.5 w-1.5 rounded-full bg-flame-500 shadow-[0_0_12px_rgba(126,217,87,0.8)]" aria-hidden />
            <span>Compete</span>
            <span className="h-1.5 w-1.5 rounded-full bg-aqua shadow-[0_0_12px_rgba(24,199,232,0.8)]" aria-hidden />
            <span>Celebrate</span>
          </p>

          <h1
            data-hero-title
            className="mt-4 font-display text-[46px] font-extrabold uppercase leading-[0.82] tracking-[-0.045em] text-white sm:text-[80px] lg:text-[96px]"
          >
            ACTICOS{" "}
            <span className="text-flame-500 drop-shadow-[0_0_28px_rgba(126,217,87,0.24)]">
              Sports
            </span>
            <span className="sr-only"> and Events</span>
          </h1>

          <p data-hero-subtitle className="mt-5 max-w-2xl font-display text-[26px] font-semibold leading-[1.08] text-white sm:text-[32px]">
            Your Ultimate Cricket Tournament Management Platform
          </p>

          <div data-hero-tagline className="mt-6 flex flex-wrap items-center gap-2">
            {highlightTaglines.map((tagline, index) => (
              <span
                key={tagline}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-3.5 py-2 text-xs font-medium text-white/80 backdrop-blur-sm"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${index === 1 ? "bg-aqua" : "bg-flame-500"}`}
                  aria-hidden
                />
                {tagline}
              </span>
            ))}
          </div>

          <div data-hero-cta className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/tournaments" className={buttonStyles({ size: "lg", className: "px-6" })}>
              Explore Tournaments
              <ArrowRight className="h-[18px] w-[18px]" />
            </Link>
            <Link to="/live" className={buttonStyles({ variant: "outline", size: "lg", className: "px-6" })}>
              <Play className="h-4 w-4 fill-current" />
              View Live Scores
            </Link>
          </div>

          <div data-hero-meta className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-aqua/15 bg-aqua/[0.06] px-4 py-2 text-xs font-medium text-white/70">
            <Radio className="h-3.5 w-3.5 text-aqua" />
            Live scoring, scorecards and leaderboards in real time
          </div>
        </div>
      </Container>
    </section>
  );
}
