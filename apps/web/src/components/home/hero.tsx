import { useRef } from "react";
import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";

import { HeroArt } from "@/components/home/hero-art";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";

const highlightTaglines = ["Organize Tournaments", "Track Live Scores", "Follow Your Teams"];

export function Hero() {
  const scope = useRef<HTMLElement>(null);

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
          .from("[data-hero-script]", { autoAlpha: 0, x: 24, duration: 0.7 }, "-=0.4")
          .fromTo(
            "[data-hero-script-line]",
            { strokeDasharray: 240, strokeDashoffset: 240 },
            { strokeDashoffset: 0, duration: 0.9 },
            "-=0.4",
          )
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
    <section ref={scope} className="relative isolate overflow-hidden bg-navy-950">
      <HeroArt />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/75 to-transparent" aria-hidden />
      <div
        className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-navy-950/90 to-transparent"
        aria-hidden
      />

      <div data-hero-ball className="pointer-events-none absolute left-[57%] top-[20%] z-[5] hidden will-change-transform xl:block" aria-hidden>
        <div
          className="relative h-14 w-14 rounded-full shadow-[0_20px_45px_rgba(0,0,0,0.55),0_0_30px_rgba(248,113,113,0.35)]"
          style={{ background: "radial-gradient(circle at 32% 28%, #ffb070, #dc2626 55%, #7f1013)" }}
        >
          <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 rotate-[18deg] bg-white/80" />
          <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 -rotate-[18deg] bg-white/80" />
        </div>
      </div>

      <Container className="relative z-10">
        <div className="max-w-3xl pb-32 pt-10 sm:pt-12 lg:pb-36 lg:pt-16">
          <p data-hero-eyebrow className="flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.3em] text-white/80">
            <span>Play</span>
            <span className="h-1 w-1 rounded-full bg-flame-400" aria-hidden />
            <span>Compete</span>
            <span className="h-1 w-1 rounded-full bg-flame-400" aria-hidden />
            <span>Celebrate</span>
          </p>

          <h1
            data-hero-title
            className="mt-3.5 font-display text-[44px] font-extrabold uppercase leading-[0.86] tracking-[0.01em] text-white sm:text-[80px] lg:text-[96px]"
          >
            ACTICOS{" "}
            <span className="bg-gradient-to-r from-flame-300 via-flame-400 to-flame-500 bg-clip-text text-transparent">
              Sports
            </span>
          </h1>

          <p data-hero-subtitle className="mt-4 max-w-2xl font-display text-[26px] font-semibold leading-[1.1] text-white sm:text-[30px]">
            Your Ultimate Cricket Tournament Management Platform
          </p>

          <p data-hero-tagline className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/70">
            {highlightTaglines.map((tagline, index) => (
              <span key={tagline} className="flex items-center gap-3">
                {index > 0 ? <span className="text-white/25" aria-hidden>|</span> : null}
                {tagline}
              </span>
            ))}
          </p>

          <div data-hero-cta className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/tournaments" className={buttonStyles({ size: "lg", className: "px-6 shadow-xl shadow-flame-600/30" })}>
              Explore Tournaments
              <ArrowRight className="h-[18px] w-[18px]" />
            </Link>
            <Link to="/live" className={buttonStyles({ variant: "outline", size: "lg", className: "px-6" })}>
              <Play className="h-4 w-4 fill-current" />
              View Live Scores
            </Link>
          </div>
        </div>
      </Container>

      <div data-hero-script className="pointer-events-none absolute right-6 top-14 hidden select-none xl:block xl:right-10" aria-hidden>
        <div
          className="rotate-[-5deg] text-right font-script text-[52px] font-bold leading-[0.9] text-[#ffb070] xl:text-[58px]"
          style={{ textShadow: "0 6px 22px rgba(2,8,20,0.9), 0 2px 4px rgba(2,8,20,0.7)" }}
        >
          Cricket
          <br />
          Beyond Limits
          <svg className="ml-auto mt-1 h-5 w-52" viewBox="0 0 220 20" fill="none">
            <path data-hero-script-line d="M4 14C56 4 150 2 216 9" stroke="#ffb070" strokeWidth="2.5" strokeLinecap="round" />
            <path
              d="M18 18C70 10 150 9 206 14"
              stroke="#ffb070"
              strokeOpacity="0.5"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
