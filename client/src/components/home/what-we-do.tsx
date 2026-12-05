import { Award, Building2, MapPin, Trophy } from "lucide-react";

import { Container } from "@/components/ui/container";

const pillars = [
  {
    icon: Trophy,
    title: "Tournament Planning",
    detail: "End-to-end league structuring, scheduling, and competitive format management.",
  },
  {
    icon: Building2,
    title: "Corporate Sporting Events",
    detail: "Turnkey corporate tournaments designed for engagement, hospitality, and team spirit.",
  },
  {
    icon: MapPin,
    title: "Venue & Match-Day Ops",
    detail: "Ground coordination, umpiring, live scoring, and seamless on-ground execution.",
  },
  {
    icon: Award,
    title: "Branding & Awards",
    detail: "Custom event branding, participant kits, ceremonies, and player registrations.",
  },
];

export function WhatWeDo() {
  return (
    <section className="bg-mist py-16 lg:py-24">
      <Container>
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-flame-500" />
            What We Do
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.025em] text-navy-950 sm:text-4xl">
            Precision Planning. Memorable Execution.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            ACTICO&apos;S SPORTS AND EVENTS plans and manages sports tournaments, corporate sporting events, venue coordination, match-day operations, and player registrations.
          </p>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            From event planning and on-ground execution to branding, awards, and participant coordination, we deliver seamless and memorable sporting experiences.
          </p>
        </div>

        <div className="mt-10 grid divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="p-6 transition-colors hover:bg-slate-50/70">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-950 text-flame-400">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-navy-950">{pillar.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{pillar.detail}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
