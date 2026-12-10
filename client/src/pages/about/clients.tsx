import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { clients } from "@/lib/site-data";
import { editorialCricketImage } from "@/lib/tournament-images";
import { StaggerGroup, StaggerItem } from "@/motion";

export function ClientsPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Our Clients"
        description="Corporate teams, banks, consultancies and brands — we build sporting experiences that bring their people together."
        backgroundImage={editorialCricketImage(4)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Our Clients" }]}
      >
        <Link to="/contact" className={buttonStyles({ variant: "accent", size: "md" })}>
          Plan an event
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>

      <section className="bg-white py-16 lg:py-24">
        <Container>
          <SectionHeading
            eyebrow="Trusted by"
            title={
              <>
                Brands that <span className="text-flame-700">play with us</span>
              </>
            }
            description="We have successfully conducted numerous sporting events and employee engagement activities for leading corporates and organisations, creating memorable experiences and fostering teamwork through sports and events."
          />

          <StaggerGroup className="mt-12 space-y-10 sm:space-y-14">
            {[clients.slice(0, 4), clients.slice(4, 8), clients.slice(8)].map((row, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-2 place-items-center gap-x-6 gap-y-8 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-14 sm:gap-y-10 lg:gap-x-20"
              >
                {row.map((client) => (
                  <StaggerItem
                    key={client.name}
                    className="flex w-full items-center justify-center sm:w-auto"
                  >
                    <img
                      src={client.logo}
                      alt={`${client.name} logo`}
                      loading="lazy"
                      style={{ maxWidth: `min(100%, ${client.maxWidth}px)`, maxHeight: `${client.maxHeight}px` }}
                      className="h-auto w-auto object-contain transition-transform duration-300 hover:scale-[1.04]"
                    />
                  </StaggerItem>
                ))}
              </div>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <section className="border-t border-line bg-white py-16 lg:py-24">
        <Container className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="Why teams come back"
              title="Sport does what offsites cannot."
              description="A well-run tournament gives colleagues a shared goal, a reason to collaborate and a memory that outlasts the final whistle. We handle the fixtures, venues, officials and match-day production so your team can simply turn up and play."
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/services/corporate-sports-events" className={buttonStyles({ size: "md" })}>
                Corporate sports events
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/about/leadership" className={buttonStyles({ variant: "outline", size: "md" })}>
                Meet the team
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-line bg-ink">
              <img
                src={editorialCricketImage(2)}
                alt="Corporate teams competing at an Acticos cricket tournament"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </Container>
      </section>

      <CtaStrip
        eyebrow="Play with us"
        title="Put your team on the field"
        description="Tell us your squad size, dates and city — we will build a corporate sports day your people will talk about for months."
        primaryLabel="Talk to our team"
        primaryTo="/contact"
        secondaryLabel="Explore services"
        secondaryTo="/services"
      />
    </>
  );
}
