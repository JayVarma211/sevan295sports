import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Compass,
  HeartPulse,
  MapPin,
  Plane,
  PlayCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { useSeo } from "@/lib/seo";
import { processSteps, services } from "@/lib/site-data";
import { toneIcon, type Tone } from "@/lib/tone";
import { editorialCricketImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";
import { NotFoundPage } from "@/pages/not-found";
import { StaggerGroup, StaggerItem } from "@/motion";

const serviceMeta: Record<string, { icon: LucideIcon; tone: Tone }> = {
  "corporate-sports-events": { icon: Building2, tone: "flame" },
  "community-sports-events": { icon: Users, tone: "emerald" },
  "international-cricket-tour": { icon: Plane, tone: "sky" },
  "domestic-cricket-tour": { icon: MapPin, tone: "amber" },
};

const programIcons: LucideIcon[] = [
  Building2,
  Briefcase,
  Sparkles,
  Trophy,
  HeartPulse,
  CalendarDays,
  ShieldCheck,
  Award,
];

const processStepIcons: LucideIcon[] = [Compass, ClipboardList, PlayCircle, Award];

export function ServiceDetailPage() {
  const { slug } = useParams();
  const service = services.find((item) => item.slug === slug);

  useSeo({
    enabled: Boolean(service),
    title: service?.title,
    description: service?.description,
    path: `/services/${slug ?? ""}`,
  });

  if (!service) {
    return <NotFoundPage />;
  }

  const meta = serviceMeta[service.slug] ?? {
    icon: Building2,
    tone: "amber" as Tone,
  };
  const Icon = meta.icon;
  const serviceIndex = services.findIndex((item) => item.slug === service.slug);
  const others = services.filter((item) => item.slug !== service.slug);

  return (
    <>
      <PageHero
        eyebrow="Our Services"
        title={service.title}
        description={service.description}
        backgroundImage={editorialCricketImage(Math.max(serviceIndex, 0))}
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "Our Services", to: "/services" },
          { label: service.title },
        ]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/contact" className={buttonStyles({ variant: "accent", size: "md" })}>
            {service.ctaLabel ?? "Enquire now"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </PageHero>

      <section className="bg-surface py-14 lg:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div className="min-w-0">
            <SectionHeading
              eyebrow="Overview"
              title={service.tagline}
              description="Everything is managed under one roof, so players focus on competing and sponsors enjoy seamless delivery."
            />
            <div className="space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base">
              <p>{service.description}</p>
              <p>
                We begin with your schedule, player tier and venue footprint, then handle fixture scheduling, umpiring,
                match-day operations and post-tournament reporting.
              </p>
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {service.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 rounded-xl border border-line bg-white p-4 text-sm text-ink"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className={cn("grid h-11 w-11 place-items-center rounded-xl", toneIcon[meta.tone])}>
                <Icon className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <div>
                <p className="font-display text-lg font-bold leading-none text-ink">What&apos;s included</p>
                <p className="text-xs text-ink-soft">Core deliverables</p>
              </div>
            </div>
            <div className="mt-6 space-y-4">
              {service.features.map((feature) => (
                <div key={feature.title} className="border-l-2 border-ink pl-4">
                  <p className="text-sm font-semibold text-ink">{feature.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{feature.description}</p>
                </div>
              ))}
            </div>
            <Link to="/contact" className={buttonStyles({ size: "md", className: "mt-6 w-full justify-center" })}>
              Request a proposal
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>

      {service.hrSection ? (
        <section className="border-t border-line bg-white py-14 lg:py-20">
          <Container className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <p className="text-xs font-semibold text-ink-soft">
                For HR &amp; People Teams
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-ink">
                {service.hrSection.whyTitle}
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
                {service.hrSection.whyIntro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-6 text-sm font-bold text-ink">We Help You</p>
              <ul className="mt-3 space-y-2.5">
                {service.hrSection.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm text-ink">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-ink p-6 text-white sm:p-8">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-ink">
                <Quote className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-white">
                {service.hrSection.leaderTitle}
              </h2>
              <p className="mt-3 font-display text-base font-semibold italic leading-relaxed text-accent">
                “{service.hrSection.leaderQuote}”
              </p>
              <div className="mt-4 space-y-4 text-sm leading-7 text-white/70">
                {service.hrSection.leaderParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-6 border-t border-white/10 pt-5 text-sm font-semibold text-white">
                {service.hrSection.leaderClosing}
              </p>
              <Link to="/contact" className={buttonStyles({ variant: "accent", size: "md", className: "mt-6" })}>
                {service.ctaLabel ?? "Plan a Corporate Event"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Container>
        </section>
      ) : null}

      {service.communitySection ? (
        <section className="border-t border-line bg-white py-14 lg:py-20">
          <Container>
            <SectionHeading
              eyebrow={service.communitySection.eyebrow}
              title={service.communitySection.title}
              description={service.communitySection.description}
            />
            <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {service.communitySection.programs.map((program, index) => {
                const ProgramIcon = programIcons[index % programIcons.length];
                return (
                  <StaggerItem key={program.title}>
                    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-accent">
                        <ProgramIcon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <h3 className="mt-4 font-display text-lg font-bold leading-snug tracking-[-0.02em] text-ink">
                        {program.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-ink-soft">
                        {program.subtitle}
                      </p>
                      <p className="mt-2.5 text-xs leading-6 text-ink-soft">{program.description}</p>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>

            <div className="mt-8 rounded-2xl bg-ink p-7 text-center text-white sm:p-10">
              <div className="mx-auto max-w-3xl">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-accent text-ink">
                  <Quote className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
                  {service.communitySection.quoteTitle}
                </h3>
                <p className="mt-4 font-display text-base italic leading-relaxed text-white/80 sm:text-lg">
                  “{service.communitySection.quoteText}”
                </p>
                <div className="mx-auto my-5 h-px w-16 bg-white/15" />
                <p className="text-sm font-semibold text-accent">{service.communitySection.quoteClosing}</p>
              </div>
            </div>
          </Container>
        </section>
      ) : null}

      <section
        className={cn(
          "border-t border-line py-14 lg:py-20",
          service.hrSection || service.communitySection ? "bg-surface" : "bg-white",
        )}
      >
        <Container>
          <SectionHeading
            eyebrow="Process"
            title="How we deliver"
            description="Four structured phases from initial brief to post-match reporting."
          />
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              {processSteps.map((step, index) => {
                const StepIcon = processStepIcons[index % processStepIcons.length];
                return (
                  <div
                    key={step.title}
                    className="group flex flex-col justify-between p-6 transition-colors hover:bg-surface"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 rounded-md bg-ink px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-accent">
                          Step 0{index + 1}
                        </span>
                        <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-ink">
                          <StepIcon className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.02em] text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-ink-soft">{step.description}</p>
                    </div>
                    <div className="mt-5 h-0.5 w-8 rounded-full bg-line transition-all duration-200 group-hover:w-14 group-hover:bg-ink" />
                  </div>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      <section
        className={cn(
          "border-t border-line py-14 lg:py-20",
          service.hrSection || service.communitySection ? "bg-white" : "bg-surface",
        )}
      >
        <Container>
          <SectionHeading eyebrow="Explore more" title="Other services" />
          <div className="grid min-w-0 gap-5 sm:grid-cols-3">
            {others.map((item, index) => {
              const OtherIcon = (serviceMeta[item.slug] ?? { icon: Building2 }).icon;
              return (
                <Link
                  key={item.slug}
                  to={`/services/${item.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-ink/40"
                >
                  <div className="relative h-40 overflow-hidden bg-ink">
                    <img
                      src={editorialCricketImage(index + 1)}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent"
                    />
                    <span className="absolute left-3.5 top-3.5 grid h-9 w-9 place-items-center rounded-xl bg-accent text-ink">
                      <OtherIcon className="h-4 w-4" strokeWidth={1.8} />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-ink group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-soft">{item.tagline}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-ink">
                      Explore service
                      <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaStrip
        title={`Ready to plan your ${service.title.toLowerCase()}?`}
        description="Share your dates and requirements — we will come back with a clear operational plan and quote."
        primaryLabel="Contact us"
        primaryTo="/contact"
        secondaryLabel="All services"
        secondaryTo="/services"
      />
    </>
  );
}
