import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { leadership } from "@/lib/site-data";
import { toneGradient } from "@/lib/tone";
import { cn } from "@/lib/utils";

export function LeadershipPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Leadership Team"
        description="Operators, cricket people and builders working together to make every tournament feel professional."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Leadership Team" }]}
      />

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="The team"
            title="People behind every match day"
            description="Small enough to move fast, experienced enough to run multi-city operations without missing a ball."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {leadership.map((person) => (
              <article
                key={person.name}
                className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-[0_12px_35px_-24px_rgba(13,27,58,0.4)] ring-1 ring-navy-950/5 transition hover:-translate-y-1 hover:shadow-[0_24px_45px_-24px_rgba(13,27,58,0.45)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={cn(
                      "grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br font-display text-2xl font-bold text-white shadow-lg",
                      toneGradient[person.tone],
                    )}
                  >
                    {person.initials}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-[10px] font-semibold text-navy-600">
                    <MapPin className="h-3 w-3" />
                    {person.city}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold leading-none text-navy-900">{person.name}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-flame-600">{person.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{person.bio}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-navy-100 bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-2xl font-bold text-navy-900">Want to build with us?</h3>
              <p className="mt-1 text-sm text-slate-600">We are always looking for people who care about the game and the details.</p>
            </div>
            <Link to="/about/careers" className={buttonStyles({ size: "md" })}>
              See open roles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Partner with the leadership team"
        description="Hosting a league, academy or corporate property? Let's talk about how we can run it together."
        primaryLabel="Contact us"
        primaryTo="/contact"
        secondaryLabel="About ACTICOS"
        secondaryTo="/about"
      />
    </>
  );
}
