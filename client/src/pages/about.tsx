import { ArrowRight, Award, CheckCircle2, Quote, ShieldCheck, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { aboutValues, leadership } from "@/lib/site-data";
import { editorialCricketImage } from "@/lib/tournament-images";
import { Reveal, StaggerGroup, StaggerItem } from "@/motion";

const aboutStats = [
  { value: "25+", label: "Host Cities" },
  { value: "150+", label: "Events Managed" },
  { value: "500+", label: "Teams Hosted" },
  { value: "2018", label: "Established" },
];

const aboutValueIcons = [ShieldCheck, Users, Award, Trophy];

const checkpoints = [
  "Professional tournament operations for clubs, academies and corporates",
  "Structured fixtures, certified umpiring and match-day reporting",
  "A community-first approach to growing the game at every level",
];

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About ACTICOS Sports and Events"
        title="Built for the love of the game"
        description="We organise, score and elevate cricket tournaments so players get a professional stage and supporters get a game worth following."
        backgroundImage={editorialCricketImage(1)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us" }]}
      >
        <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {aboutStats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3.5">
              <p className="tabular-nums font-display text-2xl font-bold text-white">{stat.value}</p>
              <p className="mt-0.5 text-xs font-medium text-white/65">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </PageHero>

      <section className="bg-surface py-14 lg:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Our story"
              title="From local grounds to a national platform"
              description="ACTICOS Sports and Events started with a simple frustration: great Mumbai cricket was being run on spreadsheets and chat threads. We built the operations and scoring backbone to change that."
            />
            <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
              Today we work with clubs, academies, corporates and communities across 25+ cities — handling fixtures,
              venues, certified officials, live scoring and the digital experience around every match.
            </p>
            <ul className="mt-6 space-y-3">
              {checkpoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/services" className={buttonStyles({ size: "md" })}>
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/about/leadership" className={buttonStyles({ variant: "outline", size: "md" })}>
                Meet the team
              </Link>
            </div>
          </div>

          <Reveal>
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink p-8 text-white sm:p-10">
              <img
                src={editorialCricketImage(0)}
                alt="ACTICOS cricket tournament night match"
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-ink/90 via-ink/80 to-ink/65" aria-hidden />
              <div className="relative">
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-accent">
                  <Trophy className="h-3.5 w-3.5" />
                  Since 2018
                </p>
                <p className="mt-6 font-display text-3xl font-bold leading-tight tracking-[-0.02em]">
                  “Every local match deserves a professional stage.”
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <Quote className="h-6 w-6 text-accent" />
                  <div>
                    <p className="text-sm font-semibold text-white">Bharat Army founding team</p>
                    <p className="text-xs text-white/60">ACTICOS Sports and Events</p>
                  </div>
                </div>
                <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                  {aboutStats.slice(0, 3).map((stat) => (
                    <div key={stat.label}>
                      <p className="tabular-nums font-display text-2xl font-bold text-accent">{stat.value}</p>
                      <p className="text-xs text-white/65">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="border-t border-line bg-white py-14 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="What drives us"
            title="Values that show up on match day"
            description="Not posters on a wall — the standards we enforce on every fixture, scorecard and partnership."
          />
          <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {aboutValues.map((value, index) => {
              const Icon = aboutValueIcons[index % aboutValueIcons.length];
              return (
                <StaggerItem key={value.title}>
                  <div className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-ink/40">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-accent">
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <h3 className="mt-5 font-display text-xl font-bold text-ink">{value.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{value.description}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-14 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Leadership"
            title="The people behind the platform"
            description="A cricket-obsessed team running operations, scoring technology and match-day logistics."
            action={
              <Link
                to="/about/leadership"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition hover:underline"
              >
                View full team
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {leadership.slice(0, 3).map((person) => (
              <div
                key={person.name}
                className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/40"
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-ink font-display text-xl font-bold text-accent">
                  {person.initials}
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-ink">{person.name}</p>
                  <p className="text-xs font-semibold text-ink-soft">{person.role}</p>
                  <p className="mt-1 text-xs text-ink-soft/80">{person.city}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Want to host a tournament with us?"
        description="Corporate leagues, maidan cups or destination tours — tell us what you have in mind and we will build the plan."
        primaryLabel="Start a conversation"
        primaryTo="/contact"
        secondaryLabel="Our Services"
        secondaryTo="/services"
      />
    </>
  );
}
