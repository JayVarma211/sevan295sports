import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, Quote } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { NotFoundPage } from "@/pages/not-found";
import { processSteps, services } from "@/lib/site-data";
import { useSeo } from "@/lib/seo";
import { toneIcon } from "@/lib/tone";
import { editorialCricketImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";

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

  const Icon = service.icon;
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
          <Link to="/contact" className={buttonStyles({ size: "md" })}>
            {service.ctaLabel ?? "Enquire now"}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/70">
            <Icon className="h-4 w-4 text-flame-400" />
            Available across 25+ cities
          </span>
        </div>

        <div className="mt-7 grid max-w-xl grid-cols-3 gap-3">
          {service.stats.map((stat) => (
            <div key={stat.label} className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3 backdrop-blur sm:px-4">
              <p className="font-display text-2xl font-bold">{stat.value}</p>
              <p className="text-[9px] font-semibold uppercase leading-tight tracking-[0.1em] text-white/45 sm:text-[10px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </PageHero>

      <section className="bg-mist py-14 lg:py-18">
        <Container className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div className="min-w-0">
            <SectionHeading
              eyebrow="Overview"
              title={service.tagline}
              description="Everything is handled by one team, so your players get a professional experience and you get a stress-free event."
            />
            <div className="space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>{service.description}</p>
              <p>
                We start with your goals, dates and budget, then build the fixtures, venue plan and match-day operations
                around them. Live scoring, scorecards and post-event reports come included.
              </p>
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {service.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5 rounded-xl bg-white p-4 text-sm text-slate-700 ring-1 ring-navy-950/5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-[0_16px_45px_-30px_rgba(13,27,58,0.5)] ring-1 ring-navy-950/5 sm:p-7">
            <div className="flex items-center gap-3">
              <span className={cn("grid h-11 w-11 place-items-center rounded-xl ring-1", toneIcon[service.tone])}>
                <Icon className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <div>
                <p className="font-display text-lg font-bold leading-none text-navy-900">What's included</p>
                <p className="text-xs text-slate-500">Core deliverables</p>
              </div>
            </div>
            <div className="mt-5 space-y-4">
              {service.features.map((feature) => (
                <div key={feature.title} className="border-l-2 border-flame-200 pl-4">
                  <p className="text-sm font-semibold text-navy-900">{feature.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{feature.description}</p>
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
        <section className="bg-white py-14 lg:py-18">
          <Container className="grid gap-6 lg:grid-cols-2">
            <div className="home-card-light rounded-2xl p-6 sm:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-700">For HR &amp; People Teams</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                {service.hrSection.whyTitle}
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
                {service.hrSection.whyIntro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-navy-900">We Help You</p>
              <ul className="mt-3 space-y-2.5">
                {service.hrSection.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-flame-600" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-navy-900 bg-[#07183a] p-6 text-white shadow-sm sm:p-8">
              <div className="relative">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-flame-400">
                  <Quote className="h-5 w-5" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-white">
                  {service.hrSection.leaderTitle}
                </h2>
                <p className="mt-3 font-display text-base font-semibold italic leading-relaxed text-flame-300">
                  “{service.hrSection.leaderQuote}”
                </p>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-300">
                  {service.hrSection.leaderParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <p className="mt-6 border-t border-white/10 pt-5 text-sm font-semibold text-white">
                  {service.hrSection.leaderClosing}
                </p>
                <Link to="/contact" className={buttonStyles({ size: "md", className: "mt-6" })}>
                  {service.ctaLabel ?? "Plan a Corporate Event"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Container>
        </section>
      ) : null}

      {service.communitySection ? (
        <section className="bg-white py-14 lg:py-18">
          <Container>
            <SectionHeading
              eyebrow={service.communitySection.eyebrow}
              title={service.communitySection.title}
              description={service.communitySection.description}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {service.communitySection.programs.map((program, index) => {
                const ProgramIcon = program.icon;
                return (
                  <motion.article
                    key={program.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -3 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
                    className="home-card-light flex flex-col rounded-2xl p-5"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-950 text-flame-400">
                      <ProgramIcon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold leading-snug tracking-[-0.02em] text-navy-950">
                      {program.title}
                    </h3>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
                      {program.subtitle}
                    </p>
                    <p className="mt-2.5 text-xs leading-6 text-slate-600">{program.description}</p>
                  </motion.article>
                );
              })}
            </div>

            <div className="mt-8 overflow-hidden rounded-2xl border border-navy-900 bg-[#07183a] p-7 text-center text-white shadow-sm sm:p-10">
              <div className="mx-auto max-w-3xl">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-flame-400">
                  <Quote className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
                  {service.communitySection.quoteTitle}
                </h3>
                <p className="mt-4 font-display text-base italic leading-relaxed text-slate-200 sm:text-lg">
                  “{service.communitySection.quoteText}”
                </p>
                <div className="mx-auto my-5 h-px w-16 bg-white/15" />
                <p className="text-sm font-semibold text-flame-300">
                  {service.communitySection.quoteClosing}
                </p>
              </div>
            </div>
          </Container>
        </section>
      ) : null}

      <section className={service.hrSection || service.communitySection ? "bg-mist py-14 lg:py-18" : "bg-white py-14 lg:py-18"}>
        <Container>
          <SectionHeading
            eyebrow="Process"
            title="How we deliver"
            description="Four structured phases from initial brief to post-match reporting."
          />
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              {processSteps.map((step, index) => {
                const StepIcon = step.icon;
                return (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.3, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="group flex flex-col justify-between p-6 transition-colors hover:bg-slate-50/70"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 rounded-md bg-navy-950 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-flame-400">
                          Step 0{index + 1}
                        </span>
                        <span className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200/80 bg-slate-50 text-navy-900 transition-colors group-hover:border-brand-200 group-hover:bg-brand-50 group-hover:text-brand-700">
                          <StepIcon className="h-4.5 w-4.5" strokeWidth={1.8} />
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.02em] text-navy-950">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-slate-600">{step.description}</p>
                    </div>
                    <div className="mt-5 h-0.5 w-8 rounded-full bg-slate-200 transition-all duration-200 group-hover:w-14 group-hover:bg-flame-500" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      <section className={service.hrSection || service.communitySection ? "bg-white py-14 lg:py-18" : "bg-mist py-14 lg:py-18"}>
        <Container>
          <SectionHeading eyebrow="Explore more" title="Other services" />
          <div className="grid min-w-0 gap-5 sm:grid-cols-3">
            {others.map((item, index) => {
              const OtherIcon = item.icon;
              return (
                <motion.div
                  key={item.slug}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    to={`/services/${item.slug}`}
                    className="home-card-light group flex h-full flex-col overflow-hidden rounded-2xl"
                  >
                    <div className="relative h-32 overflow-hidden bg-navy-950">
                      <img
                        src={editorialCricketImage(index + 1)}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/20 to-transparent" />
                      <span className="absolute left-3.5 top-3.5 grid h-9 w-9 place-items-center rounded-xl bg-navy-950/85 text-flame-400 ring-1 ring-white/15 backdrop-blur-sm">
                        <OtherIcon className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-navy-950 transition-colors group-hover:text-brand-700">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">{item.tagline}</p>
                      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-brand-700">
                        Explore service
                        <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaStrip
        title={`Ready to plan your ${service.title.toLowerCase()}?`}
        description="Share your dates and requirements — we will come back with a clear plan and quote."
        primaryLabel="Contact us"
        primaryTo="/contact"
        secondaryLabel="All services"
        secondaryTo="/services"
      />
    </>
  );
}
