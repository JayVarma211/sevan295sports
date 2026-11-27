import { ArrowRight, CheckCircle2, Quote, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { aboutStats, aboutValues, leadership } from "@/lib/site-data";
import { toneGradient } from "@/lib/tone";
import { cn } from "@/lib/utils";

const checkpoints = [
  "Professional tournament operations for clubs, academies and corporates",
  "Live ball-by-ball scoring with public scorecards and leaderboards",
  "A community-first approach to growing the game at every level",
];

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About ACTICOS Sports and Events"
        title="Built for the love of the game"
        description="We organise, score and grow cricket tournaments so players get a professional stage and fans get a game worth following."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us" }]}
      >
        <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {aboutStats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur">
              <p className="font-display text-2xl font-bold text-white">{stat.value}</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">{stat.label}</p>
            </div>
          ))}
        </div>
      </PageHero>

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Our story"
              title="From local grounds to a national platform"
              description="ACTICOS Sports and Events started with a simple frustration: great local tournaments were being run on spreadsheets and WhatsApp. We built the operations and scoring backbone to change that."
            />
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Today we work with clubs, academies, corporates and communities across 25+ cities — handling fixtures,
              venues, officials, live scoring and the digital experience around every match. The goal is simple: make
              every tournament feel as good as the game deserves.
            </p>
            <ul className="mt-6 space-y-3">
              {checkpoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-flame-500" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/services" className={buttonStyles({ size: "md" })}>
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about/leadership"
                className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}
              >
                Meet the team
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute -right-4 -top-4 hidden h-24 w-24 rounded-2xl border border-flame-300/40 sm:block" aria-hidden />
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 to-navy-950 p-8 text-white shadow-[0_30px_70px_-40px_rgba(8,18,42,0.8)]">
              <div className="pointer-events-none absolute inset-0" aria-hidden>
                <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-flame-500/20 blur-3xl" />
                <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.5)_0.6px,transparent_1px)] [background-size:18px_18px]" />
              </div>
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
                  <Trophy className="h-3.5 w-3.5 text-flame-400" />
                  Since 2018
                </span>
                <p className="mt-6 font-display text-3xl font-bold leading-tight">
                  “Every local match deserves a professional stage.”
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <Quote className="h-6 w-6 text-flame-400" />
                  <div>
                    <p className="text-sm font-semibold">Arjun Mehta</p>
                    <p className="text-xs text-white/50">Founder & CEO, ACTICOS Sports and Events</p>
                  </div>
                </div>
                <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                  {aboutStats.slice(0, 3).map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-2xl font-bold">{stat.value}</p>
                      <p className="text-[10px] uppercase tracking-wider text-white/45">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="What drives us"
            title="Values that show up on match day"
            description="Not posters on a wall — the standards we apply to every fixture, scorecard and partnership."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {aboutValues.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="group rounded-2xl border border-navy-100 bg-[#f9fbff] p-6 transition hover:-translate-y-1 hover:border-flame-200 hover:shadow-lg">
                  <span className={cn("grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br text-white shadow-lg", toneGradient[value.tone])}>
                    <Icon className="h-6 w-6" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-navy-900">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{value.description}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Leadership"
            title="The people behind the platform"
            description="A small, cricket-obsessed team that runs the operations, technology and storytelling around every tournament."
            action={
              <Link
                to="/about/leadership"
                className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600"
              >
                View full team
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {leadership.slice(0, 3).map((person) => (
              <div key={person.name} className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-navy-950/5">
                <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br font-display text-xl font-bold text-white", toneGradient[person.tone])}>
                  {person.initials}
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-navy-900">{person.name}</p>
                  <p className="text-xs font-medium text-flame-600">{person.role}</p>
                  <p className="mt-1 text-xs text-slate-500">{person.city}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Want to host a tournament with us?"
        description="Corporate leagues, community cups or an international tour — tell us what you have in mind and we will build the plan."
        primaryLabel="Start a conversation"
        primaryTo="/contact"
        secondaryLabel="Our Services"
        secondaryTo="/services"
      />
    </>
  );
}
