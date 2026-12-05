import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, BarChart3, LineChart, ShieldCheck, Trophy, UserRound, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

const features: { icon: LucideIcon; title: string; description: string; image: string }[] = [
  {
    icon: Trophy,
    title: "Tournament Management",
    description: "Fixtures, teams, registrations and points table in one place.",
    image: "/images/tournaments/champions-league.png",
  },
  {
    icon: BarChart3,
    title: "Ball-by-Ball Scoring",
    description: "Fast scorer console with extras, wickets and instant updates.",
    image: "/images/tournaments/corporate-premier.png",
  },
  {
    icon: Users,
    title: "Real-Time Leaderboards",
    description: "Live standings and team rankings updated after every match.",
    image: "/images/tournaments/summer-cup.png",
  },
  {
    icon: UserRound,
    title: "Player & Team Profiles",
    description: "Complete profiles, squads and season performance history.",
    image: "/images/tournaments/champions-league.png",
  },
  {
    icon: LineChart,
    title: "Stats & Analytics",
    description: "Batting, bowling and tournament insights for every player.",
    image: "/images/tournaments/corporate-premier.png",
  },
  {
    icon: ShieldCheck,
    title: "Secure Roles & Access",
    description: "Role-based access for admins, scorers and team managers.",
    image: "/images/tournaments/summer-cup.png",
  },
];

export function PlatformFeatures() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = features[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <section className="relative overflow-hidden bg-[#061533] py-20 text-white lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 hero-grid opacity-45" />
        <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
      </div>

      <Container className="relative">
        <SectionHeading
          dark
          eyebrow="Product"
          title="One platform. Full control."
          description="Everything needed to run a modern cricket event — from first registration to the final ball."
        />

        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <motion.article
            key={active.title}
            initial={{ opacity: 0.75, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex min-h-[380px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-white/12 bg-navy-950 p-7 sm:min-h-[440px] sm:p-10"
          >
            <img
              src={active.image}
              alt={active.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-navy-950/70" aria-hidden />

            <div className="relative z-10 max-w-lg">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-navy-950/80 text-flame-400 backdrop-blur-sm">
                <ActiveIcon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-white sm:text-3xl">
                {active.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-base">{active.description}</p>
            </div>
          </motion.article>

          <div className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#091b3f]">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const isActive = index === activeIndex;
              return (
                <button
                  key={feature.title}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={isActive}
                  className={cn(
                    "group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-200",
                    isActive ? "bg-[#0e2756]" : "hover:bg-[#0c224d]",
                  )}
                >
                  <span className="font-display text-xs font-bold tabular-nums text-slate-400">
                    0{index + 1}
                  </span>
                  <span
                    className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors",
                      isActive
                        ? "border-flame-400/40 bg-flame-400/15 text-flame-300"
                        : "border-white/10 bg-navy-950/70 text-brand-300 group-hover:text-white",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-white">{feature.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-300/80">{feature.description}</span>
                  </span>
                  <ArrowUpRight
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive ? "text-flame-300" : "text-slate-500 group-hover:text-slate-200",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
