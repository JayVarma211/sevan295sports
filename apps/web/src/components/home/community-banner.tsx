import { ArrowRight, MapPin, ShieldCheck, Trophy, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";

type CommunityCounts = {
  tournaments: number;
  players: number;
  teams: number;
  cities: number;
};

export function CommunityBanner({ counts }: { counts: CommunityCounts }) {
  const stats: { value: string; label: string; icon: LucideIcon }[] = [
    { value: String(counts.tournaments), label: "Tournaments", icon: Trophy },
    { value: String(counts.players), label: "Players", icon: Users },
    { value: String(counts.teams), label: "Teams", icon: ShieldCheck },
    { value: String(counts.cities), label: "Cities", icon: MapPin },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-ink via-deep-teal to-[#176B20] py-5">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-10 -top-16 h-56 w-56 rounded-full bg-brand-500/20 blur-2xl" />
        <div className="absolute right-1/3 top-0 h-full w-40 -skew-x-[18deg] bg-white/[0.05]" />
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.75)_0.7px,transparent_1px)] [background-size:18px_18px]" />
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-[radial-gradient(ellipse_at_bottom,rgba(0,0,0,0.32),transparent_68%)]" />
      </div>

      <Container data-reveal className="relative">
        <div className="flex flex-col gap-5 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="flex items-center gap-4">
            <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-white/20">
              <Users className="h-7 w-7" strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="font-display text-[22px] font-bold leading-tight text-white sm:text-[26px]">
                Be a Part of the Cricket Community
              </h2>
              <p className="mt-0.5 text-[13px] text-white/65">
                Register now and be a part of our growing cricket family.
              </p>
            </div>
          </div>

          <Link
            to="/register"
            className={buttonStyles({
              size: "md",
              className: "group w-full shrink-0 justify-center px-5 lg:w-auto",
            })}
          >
            Join Now
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>

          <div className="grid grid-cols-2 gap-y-4 border-t border-white/20 pt-4 sm:grid-cols-4 sm:gap-y-0 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-2.5 px-2 sm:border-l sm:border-white/15 sm:pl-5 sm:first:border-l-0 sm:first:pl-0 lg:pr-2"
                >
                  <Icon className="h-5 w-5 shrink-0 text-flame-300 sm:h-6 sm:w-6" strokeWidth={1.8} />
                  <div>
                    <p className="font-display text-lg font-bold leading-none text-white sm:text-xl">{stat.value}</p>
                    <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-white/55 sm:text-[11px]">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
