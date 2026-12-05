import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { processSteps, services } from "@/lib/site-data";
import { toneIcon } from "@/lib/tone";
import { cn } from "@/lib/utils";

export function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="What we do"
        title="Our Services"
        description="End-to-end cricket event services — from the first fixture list to the final scorecard."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Our Services" }]}
      >
        <Link to="/contact" className={buttonStyles({ size: "md" })}>
          Plan with our team
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>

      <section className="bg-mist py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Service lines"
            title="Built around how cricket actually runs"
            description="Choose a single service or let us run the whole tournament, including scoring and the digital experience."
          />

          <div className="grid gap-5 md:grid-cols-2">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.slug}
                  className="home-card-light group flex flex-col rounded-2xl p-6 transition hover:-translate-y-1 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className={cn("grid h-12 w-12 place-items-center rounded-xl ring-1", toneIcon[service.tone])}>
                      <Icon className="h-6 w-6" strokeWidth={1.8} />
                    </span>
                    <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy-500">
                      Service
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold leading-tight text-navy-900">{service.title}</h3>
                  <p className="mt-1 text-sm font-medium text-flame-600">{service.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.description}</p>

                  <ul className="mt-4 space-y-2">
                    {service.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        {highlight}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <div className="flex gap-4">
                      {service.stats.slice(0, 2).map((stat) => (
                        <div key={stat.label}>
                          <p className="font-display text-lg font-bold text-navy-900">{stat.value}</p>
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                    <Link
                      to={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-700"
                    >
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="How we work"
            title="A simple, reliable process"
            description="No black boxes. You always know what is happening and what comes next."
            align="center"
          />
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              {processSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="group flex flex-col justify-between p-6 transition-colors hover:bg-slate-50/70">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 rounded-md bg-navy-950 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-flame-400">
                          Step 0{index + 1}
                        </span>
                        <span className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200/80 bg-slate-50 text-navy-900 transition-colors group-hover:border-brand-200 group-hover:bg-brand-50 group-hover:text-brand-700">
                          <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.02em] text-navy-950">{step.title}</h3>
                      <p className="mt-2 text-xs leading-6 text-slate-600">{step.description}</p>
                    </div>
                    <div className="mt-5 h-0.5 w-8 rounded-full bg-slate-200 transition-all duration-200 group-hover:w-14 group-hover:bg-flame-500" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-navy-50 p-6 sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-navy-800">
              <Sparkles className="h-4 w-4 text-flame-500" />
              Every package includes live scoring, scorecards and a public match centre.
            </p>
            <Link to="/contact" className={buttonStyles({ size: "md" })}>
              Get a quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Need a custom tournament plan?"
        description="Mix and match services, add a tour or ask us to run the entire event end to end."
        primaryLabel="Contact our team"
        primaryTo="/contact"
        secondaryLabel="See BAPL"
        secondaryTo="/bapl"
      />
    </>
  );
}
