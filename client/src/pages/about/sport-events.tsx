import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  MapPin,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { processSteps, services } from "@/lib/site-data";
import { EDITORIAL_PHOTOS } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL, Reveal, StaggerGroup, StaggerItem } from "@/motion";

const showcaseFrames = [
  {
    id: "stadium",
    label: "Floodlit Championships",
    caption: "Evening knockouts and corporate finals staged on premier floodlit grounds.",
    image: EDITORIAL_PHOTOS.heroStadium,
    alt: "Floodlit cricket stadium prepared for tournament night action",
  },
  {
    id: "planning",
    label: "Turf League Play",
    caption: "Structured group stages, weekend fixtures, and balanced competitive tiers.",
    image: EDITORIAL_PHOTOS.tournamentPlanning,
    alt: "Cricket teams competing on curated green turf field",
  },
  {
    id: "corporate",
    label: "Corporate Team Spirit",
    caption: "Turnkey employee sports festivals built for collaboration and workplace energy.",
    image: EDITORIAL_PHOTOS.corporateCricket,
    alt: "Corporate cricket team huddled together in matching jerseys",
  },
  {
    id: "ceremony",
    label: "Awards & Presentation",
    caption: "Custom trophies, team merchandise, and post-match presentation ceremonies.",
    image: EDITORIAL_PHOTOS.awardsCeremony,
    alt: "Championship cricket trophy illuminated on dark plinth",
  },
];

const whatWeDoCards: {
  title: string;
  description: string;
  icon: LucideIcon;
  image: string;
  alt: string;
}[] = [
  {
    title: "Tournament Planning",
    description: "League formats, fixtures, points tables, and smooth weekend scheduling.",
    icon: Trophy,
    image: EDITORIAL_PHOTOS.tournamentPlanning,
    alt: "Daytime turf tournament match action",
  },
  {
    title: "Corporate Sporting Events",
    description: "Turnkey workplace tournaments designed for engagement, hospitality, and team camaraderie.",
    icon: Building2,
    image: EDITORIAL_PHOTOS.corporateCricket,
    alt: "Corporate cricket players in team huddle",
  },
  {
    title: "Venue & Match-Day Ops",
    description: "Curated grounds, certified umpires, live scoring, and on-ground captains.",
    icon: MapPin,
    image: EDITORIAL_PHOTOS.venueOperations,
    alt: "Match-ready cricket pitch stumps and leather ball",
  },
  {
    title: "Branding & Awards",
    description: "Participant kits, custom jerseys, stage branding, and presentation ceremonies.",
    icon: Award,
    image: EDITORIAL_PHOTOS.awardsCeremony,
    alt: "Championship trophy presentation",
  },
];

export function SportEventsPage() {
  const [activeFrame, setActiveFrame] = useState(0);
  const currentFrame = showcaseFrames[activeFrame] ?? showcaseFrames[0];

  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Sports & Events"
        description="ACTICOS Sports and Events designs, organises, and delivers structured tournaments, corporate championships, and curated sporting experiences across India."
        backgroundImage={EDITORIAL_PHOTOS.heroStadium}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Sports & Events" }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/services" className={buttonStyles({ variant: "accent", size: "md" })}>
            Explore Services
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/contact" className={buttonStyles({ variant: "outline-dark", size: "md" })}>
            Plan an Event
          </Link>
        </div>
      </PageHero>

      <section className="border-b border-line bg-surface py-16 lg:py-22">
        <Container className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-6">
            <SectionHeading
              eyebrow="Who We Are"
              title="What is ACTICOS Sports and Events"
              description="Built in Mumbai to give corporate sides, community leagues, and amateur clubs one dependable operations partner."
              className="mb-6"
            />
            <div className="space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base">
              <p>
                ACTICOS Sports and Events plans and executes end-to-end sporting events—combining competitive formats,
                vetted turf venues, certified officiating, hospitality, and brand storytelling under one roof.
              </p>
              <p>
                Instead of coordinating separate vendors for grounds, umpires, kits, catering, and presentation stages,
                organisations get a single operations desk accountable from kickoff brief to closing trophy.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2.5">
              {showcaseFrames.map((frame, index) => {
                const selected = index === activeFrame;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setActiveFrame(index)}
                    onMouseEnter={() => setActiveFrame(index)}
                    className={cn(
                      "rounded-xl border px-3.5 py-3 text-left transition-all",
                      selected
                        ? "border-ink bg-ink text-white shadow-sm"
                        : "border-line bg-white text-ink hover:border-ink/40",
                    )}
                  >
                    <p className={cn("text-xs font-semibold", selected ? "text-accent" : "text-ink-soft")}>
                      0{index + 1}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold leading-snug">{frame.label}</p>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentFrame.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                className="overflow-hidden rounded-2xl border border-line bg-ink shadow-[0_24px_60px_-34px_rgba(10,10,10,0.3)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={currentFrame.image}
                    alt={currentFrame.alt}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent"
                  />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-xs font-semibold text-accent">{currentFrame.label}</p>
                    <p className="mt-1 text-sm text-white/85">{currentFrame.caption}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Container>
      </section>

      <section className="border-b border-line bg-bg py-16 lg:py-22">
        <Container>
          <SectionHeading
            eyebrow="What We Do"
            title="Precision Planning. Memorable Execution."
            description="Every stage of a tournament or sporting day engineered for players, sponsors, and spectators."
          />

          <StaggerGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whatWeDoCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <StaggerItem key={card.title}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-ink/35 hover:bg-white hover:shadow-[0_18px_40px_-24px_rgba(10,10,10,0.2)]">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink">
                      <img
                        src={card.image}
                        alt={card.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent"
                      />
                      <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-xl bg-ink/90 text-accent backdrop-blur-sm">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <span className="absolute bottom-3 right-4 font-display text-xs font-bold text-white/90 tabular-nums">
                        0{index + 1}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-ink">{card.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{card.description}</p>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </Container>
      </section>

      <section className="border-b border-white/10 bg-ink py-16 text-white lg:py-22">
        <Container>
          <SectionHeading
            dark
            eyebrow="What We Deliver"
            title="Turnkey formats built around your goals"
            description="Choose the format that fits your workplace, residential community, or touring club squad."
            action={
              <Link to="/services" className={buttonStyles({ variant: "outline-dark", size: "md" })}>
                All Services
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          <StaggerGroup className="grid gap-5 md:grid-cols-2">
            {services.map((service, index) => (
              <StaggerItem key={service.slug}>
                <Link
                  to={`/services/${service.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.03] p-6 transition-colors hover:border-accent/50 hover:bg-white/[0.05] sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-xs font-bold text-accent tabular-nums">0{index + 1}</span>
                      <Sparkles className="h-4 w-4 text-white/40 transition-colors group-hover:text-accent" />
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] text-white group-hover:text-accent">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{service.tagline}</p>
                    <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                      {service.highlights.slice(0, 3).map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-white/85">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                    Explore {service.title}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-10 grid divide-y divide-white/10 rounded-2xl border border-white/12 bg-white/[0.02] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {processSteps.map((step, index) => (
              <div key={step.title} className="p-6">
                <p className="font-display text-xs font-bold text-accent tabular-nums">Step 0{index + 1}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-white">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/65">{step.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Ready to host your next sporting event?"
        description="Share your format, squad size, and preferred dates — our operations team will put together a complete plan."
        primaryLabel="Plan Your Event"
        primaryTo="/contact"
        secondaryLabel="Bharat Army Club"
        secondaryTo="/about/bharat-army"
      />
    </>
  );
}
