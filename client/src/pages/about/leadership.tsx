import { useState } from "react";

import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { leadership } from "@/lib/site-data";
import { editorialCricketImage } from "@/lib/tournament-images";
import { Reveal } from "@/motion";

type TeamPerson = {
  name: string;
  role: string;
  initials: string;
  image?: string | null;
  bio: string;
};

function TeamAvatar({ person }: { person: TeamPerson }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showPhoto = Boolean(person.image) && !imageFailed;

  return (
    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border border-line bg-ink sm:h-32 sm:w-32">
      {showPhoto ? (
        <img
          src={person.image ?? ""}
          alt={`${person.name}, ${person.role}`}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="grid h-full w-full place-items-center font-display text-2xl font-bold text-accent">
          {person.initials}
        </span>
      )}
    </div>
  );
}

export function LeadershipPage() {
  const team: TeamPerson[] = leadership.filter((person) => person.name !== "Ankit Shah");

  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="The team behind the game"
        description="Behind every successful sporting experience is a team driven by passion, expertise and a shared vision. At Acticos, our diverse team brings together sports enthusiasts, event professionals and creative minds, working collectively to deliver excellence at every stage. United by our love for sports and commitment to quality, we turn ideas into experiences and challenges into achievements."
        backgroundImage={editorialCricketImage(5)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Leadership Team" }]}
      />

      <section className="bg-surface py-16 lg:py-24">
        <Container>
          <SectionHeading
            eyebrow="The team"
            title="Leadership & Management"
            description="A focused team of sports operators, event professionals, broadcasters, marketers and administrators building professional cricket experiences across India."
          />

          <Reveal className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-ink-soft">The team</p>
                <h3 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-ink">
                  Leadership, operations, media and administration
                </h3>
              </div>
              <p className="text-xs text-ink-soft">{team.length} team members</p>
            </div>

            <div className="mt-2 grid gap-x-10 sm:grid-cols-2">
              {team.map((person) => (
                <div key={person.name} className="flex gap-5 border-b border-line py-6">
                  <TeamAvatar person={person} />
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold leading-tight text-ink">{person.name}</p>
                    <p className="mt-0.5 text-xs font-semibold text-ink-soft">{person.role}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{person.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <CtaStrip
        eyebrow="Meet the team"
        title="Work with the team behind the game"
        description="Hosting a league, club cup or corporate tournament? Tell us what you are planning and our team will build the plan with you."
        primaryLabel="Contact us"
        primaryTo="/contact"
        secondaryLabel="About Acticos"
        secondaryTo="/about"
      />
    </>
  );
}
