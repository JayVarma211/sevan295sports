import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { leadership } from "@/lib/site-data";
import { editorialCricketImage } from "@/lib/tournament-images";
import { StaggerGroup, StaggerItem } from "@/motion";

export function LeadershipPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Leadership Team"
        description="Operators, cricket administrators and engineers running every fixture and registration with precision."
        backgroundImage={editorialCricketImage(5)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Leadership Team" }]}
      />

      <section className="bg-surface py-14 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="The team"
            title="People behind every match day"
            description="Small enough to move quickly, experienced enough to deliver multi-ground Mumbai leagues without dropping a ball."
          />
          <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {leadership.map((person) => (
              <StaggerItem key={person.name}>
                <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition-colors hover:border-ink/40">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-14 w-14 place-items-center rounded-xl bg-ink font-display text-xl font-bold text-accent">
                      {person.initials}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft">
                      <MapPin className="h-3.5 w-3.5" />
                      {person.city}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold leading-none text-ink">{person.name}</h3>
                  <p className="mt-1.5 text-xs font-semibold text-ink-soft">{person.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{person.bio}</p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-2xl font-bold text-ink">Want to build with us?</h3>
              <p className="mt-1 text-sm text-ink-soft">
                We are always looking for operators, analysts and engineers who care about the details.
              </p>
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
        description="Hosting a league, club cup or corporate tournament? Let's plan it together."
        primaryLabel="Contact us"
        primaryTo="/contact"
        secondaryLabel="About ACTICOS"
        secondaryTo="/about"
      />
    </>
  );
}
