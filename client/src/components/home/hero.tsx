import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EDITORIAL_PHOTOS } from "@/lib/tournament-images";
import { Counter, EASE_EDITORIAL, MaskedWords, Reveal } from "@/motion";

const HERO_VIDEO = "/videos/hero-bg.mp4";

const heroMetrics = [
  { value: 150, suffix: "+", label: "Events Delivered" },
  { value: 25, suffix: "+", label: "Host Cities" },
  { value: 500, suffix: "+", label: "Participating Squads" },
  { value: 100, suffix: "%", label: "Certified Officiating" },
];

export function Hero() {
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Muted autoplay is allowed by browsers, but some need an explicit play()
    // call after hydration. If playback is still blocked, start it on the
    // first interaction so the video never silently stays on the poster.
    video.muted = true;
    const tryPlay = () => {
      void video.play().catch(() => undefined);
    };
    const onInteraction = () => {
      tryPlay();
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener("pointerdown", onInteraction);
      window.removeEventListener("touchstart", onInteraction);
      window.removeEventListener("keydown", onInteraction);
    };

    tryPlay();
    window.addEventListener("pointerdown", onInteraction);
    window.addEventListener("touchstart", onInteraction);
    window.addEventListener("keydown", onInteraction);

    return cleanup;
  }, []);

  return (
    <section className="relative isolate flex flex-col justify-between overflow-hidden border-b border-white/10 bg-ink text-white">
      <motion.img
        src={EDITORIAL_PHOTOS.heroStadium}
        alt="Floodlit cricket stadium pitch prepared for tournament night action"
        initial={reduceMotion ? false : { scale: 1.06, opacity: 0.72 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.25, ease: EASE_EDITORIAL }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      <video
        ref={videoRef}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={EDITORIAL_PHOTOS.heroStadium}
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        onCanPlay={(event) => void event.currentTarget.play().catch(() => undefined)}
        onLoadedData={(event) => void event.currentTarget.play().catch(() => undefined)}
      >
        <source src={HERO_VIDEO} type="video/mp4" />
      </video>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/78 to-ink/35"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink via-ink/60 to-transparent"
      />

      <Container className="relative z-10 py-20 sm:py-24 lg:py-28">
        <div className="max-w-4xl">
          <h1 className="text-balance font-display text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-white">
            <MaskedWords lines={["Acticos Sports & Events"]} />
          </h1>

          <Reveal delay={0.18} y={14}>
            <p className="mt-4 font-display text-xl font-semibold tracking-[-0.015em] text-accent sm:text-2xl lg:text-[1.85rem]">
              Sports &amp; Events Organised to Perfection.
            </p>
          </Reveal>

          <Reveal delay={0.26} y={16}>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/82 sm:text-lg">
              From structured corporate championships and community festivals to curated cricket tours — we deliver
              seamless, memorable sporting experiences across India.
            </p>
          </Reveal>

          <Reveal delay={0.34} y={14}>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/contact" className={buttonStyles({ variant: "accent", size: "lg" })}>
                Plan an Event
                <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-0.5" />
              </Link>
              <Link to="/services" className={buttonStyles({ variant: "outline-dark", size: "lg" })}>
                Explore Services
              </Link>
            </div>
          </Reveal>
        </div>
      </Container>

      <div className="relative z-10 border-t border-white/12 bg-ink/60 backdrop-blur-md">
        <Container>
          <div className="grid grid-cols-2 divide-y divide-white/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {heroMetrics.map((metric, idx) => (
              <Reveal key={metric.label} delay={0.34 + idx * 0.05} y={10} className="px-2 py-5 sm:px-6">
                <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">
                  <Counter value={metric.value} suffix={metric.suffix} />
                </p>
                <p className="mt-1 text-xs font-medium text-white/65 sm:text-sm">{metric.label}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </div>
    </section>
  );
}
