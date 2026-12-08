import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { BusinessWordmark } from "@/components/brand/business-wordmark";
import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { businessVerticals } from "@/lib/site-data";
import { editorialCricketImage } from "@/lib/tournament-images";
import { StaggerGroup, StaggerItem } from "@/motion";

export function BusinessVerticalsPage() {
  return (
    <>
      <PageHero
        eyebrow="Business Verticals"
        title="Four verticals. One accountable group."
        description="Broadcasting, sports technology, event management and turnkey sports operations — four specialist teams working as one, from the first fixture list to the final highlight reel."
        backgroundImage={editorialCricketImage(3)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Business Verticals" }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/contact"
            className={buttonStyles({ variant: "accent", size: "md", className: "w-full justify-center sm:w-auto" })}
          >
            Talk to our team
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#verticals"
            className={buttonStyles({ variant: "outline-dark", size: "md", className: "w-full justify-center sm:w-auto" })}
          >
            Explore the verticals
          </a>
        </div>
      </PageHero>

      <section id="verticals" className="scroll-mt-24 bg-surface py-16 lg:py-24">
        <Container>
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Our Business Verticals"
                title={
                  <>
                    Integrated solutions in sport, technology,{" "}
                    <span className="text-flame-700">broadcast and events.</span>
                  </>
                }
                description="At Acticos Sports & Events, we operate across four specialised business verticals, delivering integrated solutions in sports, technology, broadcasting and event management. Each vertical is designed to provide professional, innovative and end-to-end services that enhance experiences for corporates, brands, sports organisations and sporting communities."
              />
            </div>
            <div className="lg:col-span-5 lg:justify-self-end">
              <p className="max-w-sm border-l-2 border-ink pl-4 text-sm leading-relaxed text-ink-soft">
                Choose the vertical you need, or engage the group end to end — the same standards, the same
                operations desk, the same accountable team.
              </p>
            </div>
          </div>

          <StaggerGroup className="mt-12 grid gap-6 lg:grid-cols-2">
            {businessVerticals.map((vertical, index) => (
              <StaggerItem key={vertical.slug}>
                <Link
                  to={`/business-verticals/${vertical.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-ink/40 hover:shadow-[0_24px_50px_-32px_rgba(10,10,10,0.32)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
                    <img
                      src={vertical.image}
                      alt={vertical.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                      {`0${index + 1}`} · {vertical.category}
                    </p>
                    <BusinessWordmark name={vertical.name} className="mt-3 text-[26px]" />
                    <p className="mt-2 text-xs font-semibold text-ink-soft">{vertical.tagline}</p>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">{vertical.summary}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-ink">
                      Explore {vertical.name}
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <CtaStrip
        eyebrow="One group, four teams"
        title="Not sure which vertical you need?"
        description="Tell us what you are planning and we will point you to the right team — or build a combined plan across the group."
        primaryLabel="Start a conversation"
        primaryTo="/contact"
        secondaryLabel="About Acticos"
        secondaryTo="/about"
      />
    </>
  );
}
