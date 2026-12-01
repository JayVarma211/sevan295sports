import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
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
  const others = services.filter((item) => item.slug !== service.slug);

  return (
    <>
      <PageHero
        eyebrow="Our Services"
        title={service.title}
        description={service.description}
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "Our Services", to: "/services" },
          { label: service.title },
        ]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/contact" className={buttonStyles({ size: "md" })}>
            Enquire now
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

      <section className="bg-white py-14 lg:py-18">
        <Container>
          <SectionHeading eyebrow="Process" title="How we deliver" align="center" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <div key={step.title} className="relative rounded-2xl border border-navy-100 bg-[#f9fbff] p-6">
                  <span className="absolute right-4 top-4 font-display text-4xl font-extrabold text-navy-100">
                    0{index + 1}
                  </span>
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-white">
                    <StepIcon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-mist py-14 lg:py-18">
        <Container>
          <SectionHeading eyebrow="Explore more" title="Other services" />
          <div className="grid min-w-0 gap-4 sm:grid-cols-3">
            {others.map((item) => {
              const OtherIcon = item.icon;
              return (
                <Link
                  key={item.slug}
                  to={`/services/${item.slug}`}
                  className="group flex min-w-0 items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1", toneIcon[item.tone])}>
                    <OtherIcon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-bold leading-tight text-navy-900">{item.title}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{item.tagline}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-flame-600" />
                </Link>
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
