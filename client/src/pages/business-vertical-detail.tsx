import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { BusinessWordmark } from "@/components/brand/business-wordmark";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { useSeo } from "@/lib/seo";
import { businessVerticals, sportsOffered } from "@/lib/site-data";
import { editorialCricketImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";
import { NotFoundPage } from "@/pages/not-found";
import { Reveal, StaggerGroup, StaggerItem } from "@/motion";

const verticalIndex = (index: number) => `0${index + 1}`;

export function BusinessVerticalDetailPage() {
  const { slug } = useParams();
  const vertical = businessVerticals.find((item) => item.slug === slug);
  const index = Math.max(
    businessVerticals.findIndex((item) => item.slug === slug),
    0,
  );

  useSeo({
    enabled: Boolean(vertical),
    title: vertical ? `${vertical.name} — ${vertical.tagline}` : undefined,
    description: vertical ? `${vertical.summary} ${vertical.category} by Acticos Sports & Events.` : undefined,
    path: `/business-verticals/${slug ?? ""}`,
  });

  if (!vertical) {
    return <NotFoundPage />;
  }

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-white/10 bg-ink text-white">
        <img
          src={editorialCricketImage(index + 1)}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/55"
        />

        <Container className="relative py-12 lg:py-20">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-white/60">
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-white/35" aria-hidden />
            <Link to="/business-verticals" className="transition hover:text-white">
              Business Verticals
            </Link>
            <ChevronRight className="h-3 w-3 text-white/35" aria-hidden />
            <span className="font-medium text-white">{vertical.name}</span>
          </nav>

          <p className="mt-8 inline-flex items-center gap-2 text-[13px] font-semibold text-accent">
            <span aria-hidden className="inline-block h-[2px] w-4 rounded-full bg-accent" />
            {vertical.category}
          </p>

          <h1 className="mt-3 text-[46px] leading-none sm:text-[64px]">
            <BusinessWordmark name={vertical.name} suffixClassName="text-white" />
          </h1>
          <p className="mt-3 text-lg font-semibold text-white sm:text-xl">{vertical.tagline}</p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">{vertical.summary}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={vertical.to}
              className={buttonStyles({ variant: "accent", size: "md", className: "w-full justify-center sm:w-auto" })}
            >
              {vertical.ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/business-verticals"
              className={buttonStyles({
                variant: "outline-dark",
                size: "md",
                className: "w-full justify-center sm:w-auto",
              })}
            >
              All verticals
            </Link>
          </div>
        </Container>
      </section>

      <section className="bg-surface py-16 lg:py-24">
        <Container className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="group relative overflow-hidden rounded-2xl border border-line bg-ink shadow-[0_28px_60px_-40px_rgba(10,10,10,0.45)]">
              <img
                src={vertical.image}
                alt={vertical.imageAlt}
                loading="lazy"
                className={cn(
                  "w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                  vertical.slug === "acticast" ? "aspect-[16/10]" : "aspect-[3/4]",
                )}
              />
            </div>
          </Reveal>

          <div className="min-w-0 lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <span className="font-display font-bold tabular-nums text-ink">{verticalIndex(index)}</span>
              <span className="h-px w-5 bg-line" aria-hidden />
              Overview
            </p>

            <h2 className="mt-4 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[38px]">
              {vertical.category}
            </h2>

            <p className="mt-5 text-sm leading-7 text-ink-soft sm:text-base">{vertical.description}</p>

            <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
              {vertical.capabilities.map((capability) => (
                <li key={capability} className="flex items-start gap-2.5 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                  {capability}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to={vertical.to} className={buttonStyles({ size: "md" })}>
                {vertical.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition hover:underline"
              >
                Ask a question
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {vertical.slug === "actisports" ? (
        <section className="border-t border-white/10 bg-ink py-16 text-white lg:py-24">
          <Container>
            <div className="grid items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <SectionHeading
                  dark
                  eyebrow="ActiSPORTS · Sports we organise"
                  title="We organise tournaments for you."
                  description="Cricket, football, pickleball and more — structured draws, certified officials, venues and match-day production, run by one operations desk."
                />
              </div>
              <p className="max-w-md text-sm leading-relaxed text-white/65 lg:col-span-5 lg:justify-self-end">
                Corporate leagues, society championships, academy fixtures and multi-sport carnivals — every format is
                planned, officiated and delivered to the same professional standard.
              </p>
            </div>

            <StaggerGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sportsOffered.map((sport, sportIndex) => (
                <StaggerItem key={sport.name}>
                  <article className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/12 bg-ink transition-colors duration-300 hover:border-white/30">
                    <img
                      src={sport.image}
                      alt={sport.imageAlt}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-80 transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent"
                    />
                    <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
                      <span className="font-display text-xs font-bold tracking-[0.16em] text-white/60 tabular-nums">
                        {verticalIndex(sportIndex)}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-white/50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <h3 className="font-display text-2xl font-bold leading-none tracking-[-0.02em] text-white sm:text-3xl">
                        {sport.name}
                      </h3>
                      <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
                        {sport.audience}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-white/70">{sport.description}</p>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
              <p className="text-sm text-white/55">
                Also badminton, athletics, volleyball, table tennis, carrom and society multi-sport carnivals.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition hover:underline"
              >
                Request a sport
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Container>
        </section>
      ) : null}

      <CtaStrip
        title={`Ready to work with ${vertical.name}?`}
        description="Share what you are planning and the team will come back with a clear scope, timeline and quote."
        primaryLabel={vertical.ctaLabel}
        primaryTo={vertical.to}
        secondaryLabel="All verticals"
        secondaryTo="/business-verticals"
      />
    </>
  );
}
