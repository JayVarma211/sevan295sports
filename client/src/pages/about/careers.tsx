import { ArrowRight, Briefcase, MapPin, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { careers } from "@/lib/site-data";
import { editorialCricketImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";
import { StaggerGroup, StaggerItem } from "@/motion";

const perks = [
  {
    title: "Own the outcome",
    description: "Small teams, real ownership and the freedom to ship improvements straight to match day.",
    icon: Sparkles,
  },
  {
    title: "Cricket-first culture",
    description: "Match mornings, turf nets and live tournaments are part of the job — never an afterthought.",
    icon: Briefcase,
  },
  {
    title: "Grow with the platform",
    description: "Hands-on mentorship and direct responsibility as ACTICOS expands across leagues and cities.",
    icon: Users,
  },
];

export function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Careers"
        description="Help us build the operating system for competitive cricket — one tournament at a time."
        backgroundImage={editorialCricketImage(1)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Careers" }]}
      />

      <section className="bg-surface py-14 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Why ACTICOS"
            title="Work where the game matters"
            description="We are a focused crew with a growing Mumbai and national footprint. If you value execution and live sport, you will fit right in."
          />
          <StaggerGroup className="grid gap-5 sm:grid-cols-3">
            {perks.map((perk) => {
              const Icon = perk.icon;
              return (
                <StaggerItem key={perk.title}>
                  <div className="h-full rounded-2xl border border-line bg-white p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-accent">
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold text-ink">{perk.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{perk.description}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </Container>
      </section>

      <section className="border-t border-line bg-white py-14 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Open roles"
            title="Current openings"
            description="Do not see an exact match? Send your profile anyway — strong operators are always welcome."
          />
          {careers.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center sm:p-10">
              <p className="font-display text-xl font-bold text-ink">No open roles right now</p>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                We are not hiring for a specific position at the moment, but we are always glad to meet operators,
                analysts and engineers who care about live sport.
              </p>
              <Link to="/contact" className={buttonStyles({ size: "md", className: "mt-5" })}>
                Send your profile
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line">
              {careers.map((job, index) => (
                <div
                  key={job.title}
                  className={cn(
                    "flex flex-col gap-4 bg-surface p-5 transition-colors hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:p-6",
                    index > 0 && "border-t border-line",
                  )}
                >
                  <div>
                    <h3 className="font-display text-xl font-bold text-ink">{job.title}</h3>
                    <p className="mt-1.5 text-sm text-ink-soft">{job.description}</p>
                    <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                      <span className="font-semibold text-ink">{job.type}</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5" />
                        {job.department}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                    </div>
                  </div>
                  <Link to="/contact" className={buttonStyles({ size: "md", className: "shrink-0" })}>
                    Apply now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>

      <CtaStrip
        eyebrow="Join the team"
        title="No perfect role listed?"
        description="Tell us what you do best. We are always glad to meet people who love sport and crisp execution."
        primaryLabel="Send your profile"
        primaryTo="/contact"
        secondaryLabel="Meet the team"
        secondaryTo="/about/leadership"
      />
    </>
  );
}
