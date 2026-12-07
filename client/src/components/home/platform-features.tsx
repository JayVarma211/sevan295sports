import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { processSteps } from "@/lib/site-data";
import { EDITORIAL_PHOTOS } from "@/lib/tournament-images";
import { Reveal, StaggerGroup, StaggerItem } from "@/motion";

export function PlatformFeatures() {
  return (
    <section className="border-b border-line bg-surface py-16 lg:py-24">
      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="How We Operate"
              title="One operations standard from brief to trophy"
              description="Built for corporate organisations, clubs, residential societies, and touring squads."
              className="mb-8"
            />

            <StaggerGroup className="divide-y divide-line border-y border-line">
              {processSteps.map((step, index) => (
                <StaggerItem key={step.title}>
                  <div className="group grid grid-cols-[2.5rem_1fr] gap-4 py-5 transition-colors hover:bg-white/60 sm:px-2">
                    <span className="font-display text-sm font-bold text-ink-soft transition-colors group-hover:text-ink tabular-nums">
                      0{index + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.description}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal delay={0.18} className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/services" className={buttonStyles({ variant: "primary", size: "md" })}>
                See How We Deliver
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/about" className={buttonStyles({ variant: "outline", size: "md" })}>
                Our Story
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="lg:col-span-7">
            <div className="group overflow-hidden rounded-2xl border border-line bg-ink shadow-[0_24px_60px_-34px_rgba(10,10,10,0.3)]">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={EDITORIAL_PHOTOS.overseasTour}
                  alt="Touring cricketers stepping onto a manicured green outfield"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-line pt-5 text-sm text-ink-soft sm:flex-row sm:items-center">
              <p className="max-w-lg font-medium text-ink">
                Certified umpires, curated turf grounds, custom jerseys, hospitality, and match-day captains handled under
                one roof.
              </p>
              <Link to="/about/bharat-army" className="inline-flex shrink-0 items-center gap-1.5 font-bold text-ink hover:underline">
                Bharat Army Club
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
