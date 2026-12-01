import { BarChart3, LineChart, ShieldCheck, Trophy, UserRound, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";

const features: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Trophy,
    title: "Tournament Management",
    description: "Fixtures, teams, registrations and points table in one place.",
  },
  {
    icon: BarChart3,
    title: "Ball-by-Ball Scoring",
    description: "Fast scorer console with extras, wickets and instant updates.",
  },
  {
    icon: Users,
    title: "Real-Time Leaderboards",
    description: "Live standings and team rankings updated after every match.",
  },
  {
    icon: UserRound,
    title: "Player & Team Profiles",
    description: "Complete profiles, squads and season performance history.",
  },
  {
    icon: LineChart,
    title: "Stats & Analytics",
    description: "Batting, bowling and tournament insights for every player.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Roles & Access",
    description: "Role-based access for admins, scorers and team managers.",
  },
];

export function PlatformFeatures() {
  return (
    <section className="relative overflow-hidden bg-forest-900 py-20 text-white lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-brand-500/10 blur-[100px]" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-cyan-muted/10 blur-[110px]" />
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(127,168,137,0.3)_0.6px,transparent_1px)] [background-size:20px_20px]" />
      </div>

      <Container className="relative">
        <SectionHeading
          dark
          eyebrow="Product"
          title="Platform Features"
          description="Everything needed to run a modern cricket event — from first registration to the final ball."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                data-reveal
                data-tilt
                className="home-card-dark home-tilt rounded-2xl p-6"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-green-sage/15 bg-white/5 text-green-sage">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-5 text-[15px] font-bold tracking-[-0.02em] text-white">{feature.title}</h3>
                <p className="mt-2 text-xs leading-6 text-white/50">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
