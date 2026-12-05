import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Handshake, Star, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { HeroArt } from "@/components/home/hero-art";
import { HeroLiveScorecard } from "@/components/home/hero-live-scorecard";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import type { MatchDetail, Player } from "@/lib/api";
import { cn } from "@/lib/utils";

const heroHighlights = [
  { icon: Trophy, label: "Premium Tournaments" },
  { icon: Users, label: "Expert Organisation" },
  { icon: Star, label: "Unmatched Experience" },
  { icon: Handshake, label: "A Strong Sports Community" },
];

export type HeroStats = {
  tournaments: number;
  players: number;
  teams: number;
  cities: number;
  liveMatches: number;
};

export function Hero({
  stats: _stats,
  liveMatch,
  liveTournamentName,
  liveOversPerMatch,
  players = [],
}: {
  stats: HeroStats;
  liveMatch?: MatchDetail | null;
  liveTournamentName?: string | null;
  liveOversPerMatch?: number;
  players?: Player[];
}) {
  const scope = useRef<HTMLElement>(null);
  const [allowVideo, setAllowVideo] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 760], [0, 48]);

  useEffect(() => {
    const connection = (
      navigator as Navigator & {
        connection?: {
          saveData?: boolean;
          effectiveType?: string;
          addEventListener?: (type: string, listener: () => void) => void;
          removeEventListener?: (type: string, listener: () => void) => void;
        };
      }
    ).connection;

    const update = () => {
      const slowNetwork =
        Boolean(connection?.saveData) ||
        connection?.effectiveType === "slow-2g" ||
        connection?.effectiveType === "2g";
      setAllowVideo(!slowNetwork);
    };

    update();
    connection?.addEventListener?.("change", update);
    return () => connection?.removeEventListener?.("change", update);
  }, []);

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
  };
  const item = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <section
      ref={scope}
      className="relative isolate flex min-h-[calc(100svh-76px)] items-center overflow-hidden bg-navy-950"
    >
      <motion.div
        className="absolute inset-0"
        style={reduceMotion ? undefined : { y: parallaxY, scale: 1.06 }}
      >
        <div className={cn("absolute inset-0 transition-opacity duration-700", videoReady ? "opacity-0" : "opacity-100")}>
          <HeroArt />
        </div>

        {allowVideo ? (
          <video
            className={cn(
              "absolute inset-0 h-full w-full object-cover object-[62%_center] transition-opacity duration-1000",
              videoReady ? "opacity-90" : "opacity-100",
            )}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/hero-poster.svg"
            aria-hidden
            tabIndex={-1}
            onCanPlay={() => setVideoReady(true)}
            onLoadedData={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
          >
            <source src="/videos/hero-bg.mp4" type="video/mp4" />
          </video>
        ) : null}
      </motion.div>

      <div className="absolute inset-0 bg-navy-950/70" aria-hidden />
      <div className="absolute inset-0 hero-grid opacity-50" aria-hidden />

      <Container className="relative z-10 py-16 lg:py-20">
        <div className={cn(liveMatch && "grid gap-10 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-center")}>
          <motion.div variants={container} initial="hidden" animate="show" className="max-w-[820px]">
          <motion.h1
            variants={item}
            className="font-display text-[52px] font-extrabold italic uppercase leading-[0.88] tracking-[-0.03em] text-white sm:text-[84px] lg:text-[96px]"
          >
            <span className="block">ACTICOS</span>
            <span className="mt-1 block text-flame-400">SPORTS</span>
            <span className="sr-only"> and Events</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-2xl font-display text-[22px] font-bold leading-[1.2] text-white sm:text-[28px]"
          >
            Sports &amp; Events Organised to Perfection
          </motion.p>

          <motion.p
            variants={item}
            className="mt-3 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg"
          >
            From thrilling tournaments to unforgettable sporting events — we bring the game closer to you.
          </motion.p>

          <motion.div variants={item} className="mt-7">
            <Link to="/tournaments" className={buttonStyles({ size: "lg", className: "rounded-full px-7" })}>
              Explore Tournaments
              <ArrowRight className="h-[18px] w-[18px] transition group-hover/button:translate-x-0.5" />
            </Link>
          </motion.div>

          <motion.div variants={item} className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            {heroHighlights.map((entry) => {
              const Icon = entry.icon;
              return (
                <div key={entry.label} className="flex items-center gap-2.5 text-left">
                  <Icon className="h-5 w-5 shrink-0 text-flame-400" strokeWidth={1.75} />
                  <span className="text-xs font-medium leading-tight text-slate-200">{entry.label}</span>
                </div>
              );
            })}
          </motion.div>
          </motion.div>

          {liveMatch ? (
            <HeroLiveScorecard
              match={liveMatch}
              tournamentName={liveTournamentName}
              oversPerMatch={liveOversPerMatch}
              players={players}
            />
          ) : null}
        </div>
      </Container>
    </section>
  );
}
