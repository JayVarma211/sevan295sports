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

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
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
                  className="group flex flex-col rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(13,27,58,0.45)] ring-1 ring-navy-950/5 transition hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgba(13,27,58,0.5)] sm:p-7"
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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="relative rounded-2xl border border-navy-100 bg-[#f9fbff] p-6">
                  <span className="absolute right-4 top-4 font-display text-4xl font-extrabold text-navy-100">
                    0{index + 1}
                  </span>
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-white">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </div>
              );
            })}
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
