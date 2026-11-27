import { ArrowRight, CalendarDays, MapPin, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { clubPillars, clubStats, events } from "@/lib/site-data";
import { toneGradient, toneIcon } from "@/lib/tone";
import { cn } from "@/lib/utils";

export function BharatArmyPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Bharat Army Cricket Club"
        description="A fan-first cricket club bringing players, supporters and communities together across the country."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Bharat Army Cricket Club" }]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur">
            <TeamCrest name="Bharat Army" short="BA" tone="gold" className="h-12 w-10" />
            <div>
              <p className="text-sm font-bold text-white">Official fan club</p>
              <p className="text-xs text-white/50">Est. 2018 · 40+ cities</p>
            </div>
          </div>
          <Link to="/register" className={buttonStyles({ size: "md" })}>
            Join the club
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </PageHero>

      <section className="bg-[#f3f6fc] py-10">
        <Container>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clubStats.map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-white p-5 text-center shadow-[0_10px_30px_-20px_rgba(13,27,58,0.4)] ring-1 ring-navy-950/5">
                <p className="font-display text-3xl font-extrabold text-navy-900">{stat.value}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Who we are"
              title="More than a fan club"
              description="Bharat Army Cricket Club is where the love for cricket becomes something you can actually do — play, volunteer, travel and cheer together."
            />
            <div className="space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                Members get access to club tournaments, fan meets and match-day screenings. Our club sides compete
                under the Bharat Army crest in ACTICOS and partner events, with selection open to every member.
              </p>
              <p>
                We also run community initiatives — free coaching weekends, school visits and equipment drives — because
                the game grows when the next generation gets a chance to play.
              </p>
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {clubPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="rounded-2xl border border-navy-100 bg-[#f9fbff] p-4">
                    <span className={cn("grid h-10 w-10 place-items-center rounded-lg ring-1", toneIcon[pillar.tone])}>
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </span>
                    <p className="mt-3 font-display text-lg font-bold text-navy-900">{pillar.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{pillar.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 to-navy-950 p-7 text-white shadow-[0_30px_70px_-40px_rgba(8,18,42,0.8)]">
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-flame-500/20 blur-3xl" />
              <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.5)_0.6px,transparent_1px)] [background-size:18px_18px]" />
            </div>
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TeamCrest name="Bharat Army" short="BA" tone="gold" className="h-14 w-12" />
                  <div>
                    <p className="font-display text-xl font-bold leading-none">Club membership</p>
                    <p className="mt-1 text-xs text-white/50">Season 2026</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Open
                </span>
              </div>

              <ul className="mt-6 space-y-3">
                {[
                  "Entry to club tournaments and fan meets",
                  "Priority access to match-day screenings",
                  "Members-only training and coaching sessions",
                  "Official Bharat Army member kit",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-white/75">
                    <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-flame-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link to="/register" className={buttonStyles({ variant: "white", size: "md", className: "mt-7 w-full justify-center" })}>
                Become a member
                <ArrowRight className="h-4 w-4 text-flame-500" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Club calendar"
            title="Where to find us next"
            description="Fan meets, tournaments and community sessions coming up."
            action={
              <Link to="/news" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600">
                News & Events
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {events.map((event) => (
              <div key={event.title} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-navy-950/5">
                <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white", toneGradient.amber)}>
                  <CalendarDays className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold leading-tight text-navy-900">{event.title}</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {event.city} · {event.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Bring the Bharat Army to your city"
        description="Want to start a chapter, host a fan meet or enter a club side? We would love to hear from you."
        primaryLabel="Get in touch"
        primaryTo="/contact"
        secondaryLabel="Tournaments"
        secondaryTo="/bapl/tournaments"
      />
    </>
  );
}
