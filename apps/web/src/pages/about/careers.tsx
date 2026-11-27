import { ArrowRight, Briefcase, MapPin, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { careers } from "@/lib/site-data";
import { toneIcon } from "@/lib/tone";
import { cn } from "@/lib/utils";

const perks = [
  { title: "Own the outcome", description: "Small teams, real responsibility and the freedom to ship ideas fast.", icon: Sparkles, tone: "flame" as const },
  { title: "Cricket-first culture", description: "Match days, nets and tournaments are part of the job — not a distraction.", icon: Briefcase, tone: "amber" as const },
  { title: "Grow with us", description: "Learning budget, mentorship and a clear path as the platform scales.", icon: Users, tone: "sky" as const },
];

export function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Careers"
        description="Help us build the operating system for competitive cricket — one tournament at a time."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Careers" }]}
      />

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Why ACTICOS"
            title="Work where the game matters"
            description="We are a small team with a national footprint. If you like ownership and live sport, you will fit right in."
          />
          <div className="grid gap-5 sm:grid-cols-3">
            {perks.map((perk) => {
              const Icon = perk.icon;
              return (
                <div key={perk.title} className="rounded-2xl bg-white p-6 ring-1 ring-navy-950/5">
                  <span className={cn("grid h-11 w-11 place-items-center rounded-xl ring-1", toneIcon[perk.tone])}>
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-navy-900">{perk.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{perk.description}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Open roles"
            title="Current openings"
            description="Do not see a fit? Send us your profile anyway — we keep good people on the radar."
          />
          <div className="overflow-hidden rounded-2xl border border-navy-100">
            {careers.map((job, index) => (
              <div
                key={job.title}
                className={cn(
                  "flex flex-col gap-4 bg-[#f9fbff] p-5 transition hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:p-6",
                  index > 0 && "border-t border-navy-100",
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl font-bold text-navy-900">{job.title}</h3>
                    <span className="rounded-full bg-flame-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-flame-700 ring-1 ring-flame-200">
                      {job.type}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{job.description}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-navy-400" />
                      {job.department}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-navy-400" />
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
        </Container>
      </section>

      <CtaStrip
        title="No perfect role yet?"
        description="Tell us what you do best. We are always open to meeting people who love sport and execution."
        primaryLabel="Send your profile"
        primaryTo="/contact"
        secondaryLabel="Meet the team"
        secondaryTo="/about/leadership"
      />
    </>
  );
}
