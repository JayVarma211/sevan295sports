import {
  ArrowRight,
  Award,
  CalendarDays,
  CreditCard,
  Dumbbell,
  IdCard,
  MapPin,
  Plane,
  Quote,
  Shirt,
  Tag,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { editorialCricketImage } from "@/lib/tournament-images";
import { StaggerGroup, StaggerItem } from "@/motion";

const clubStats = [
  { value: "105+", label: "Active Members" },
  { value: "2019", label: "Founded" },
  { value: "40+", label: "Season Matches" },
  { value: "Mumbai", label: "Home Turf" },
];

const clubEvents = [
  { title: "Weekend Leather-Ball Rounds", city: "Mumbai Maidans", date: "Every Saturday & Sunday" },
  { title: "Indoor & Outdoor Net Sessions", city: "Andheri & Bandra", date: "Weekly Practice" },
  { title: "Outstation Club Tours", city: "Lonavala & Gujarat", date: "Seasonal Bilateral Series" },
];

const membershipBenefits = [
  {
    icon: CreditCard,
    title: "Yearly Membership Model",
    description: "Pay a one-time annual membership fee and enjoy cricket throughout the year with no match-wise charges.",
  },
  {
    icon: Target,
    title: "Indoor & Outdoor Net Sessions",
    description: "Regular practice sessions during the off-season and monsoon to keep players match-ready.",
  },
  {
    icon: Trophy,
    title: "BAPL Tournament Access",
    description: "Exclusive opportunities to participate in the ACTICOS BAPL Tournaments.",
  },
  {
    icon: Shirt,
    title: "Customized Merchandise & Goodies",
    description: "Receive personalized club merchandise and essential player goodies every season.",
  },
  {
    icon: Dumbbell,
    title: "Online Fitness Sessions",
    description: "Access professional fitness and conditioning sessions during the off-season.",
  },
  {
    icon: Users,
    title: "Bi-Lateral Series Participation",
    description: "Represent the club in exciting 3-match, 5-match, and 7-match bilateral series against other teams.",
  },
  {
    icon: Plane,
    title: "Outstation Cricket Tours",
    description: "Travel to destinations like Gujarat, Lonavala, and other locations for competitive cricket and memorable experiences.",
  },
  {
    icon: Tag,
    title: "Exclusive Sponsor Discounts",
    description: "Enjoy special member-only discounts on cricket gear, equipment, and partner-brand offerings.",
  },
  {
    icon: IdCard,
    title: "Official Membership ID Card",
    description: "Get a customized Bharat Army Cricket Club Membership ID Card for the season.",
  },
];

export function BharatArmyPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Bharat Army Cricket Club"
        description="A passionate community of amateur leather-ball cricketers based in Mumbai — founded in 2019 and thriving with 105+ active members."
        backgroundImage={editorialCricketImage(0)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Bharat Army Cricket Club" }]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3">
            <TeamCrest name="Bharat Army" short="BA" tone="gold" className="h-12 w-10" />
            <div>
              <p className="text-sm font-bold text-white">Mumbai Leather-Ball Club</p>
              <p className="text-xs text-white/65">Est. 2019 · 105+ active members</p>
            </div>
          </div>
          <Link to="/contact" className={buttonStyles({ variant: "accent", size: "md" })}>
            Enquire for Membership
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </PageHero>

      <section className="bg-surface py-12">
        <Container>
          <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clubStats.map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="rounded-2xl border border-line bg-white p-5 text-center transition-colors hover:border-ink/35">
                  <p className="tabular-nums font-display text-3xl font-extrabold text-ink">{stat.value}</p>
                  <p className="mt-1 text-xs font-semibold text-ink-soft">
                    {stat.label}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      <section className="border-t border-line bg-white py-14 lg:py-20">
        <Container className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Our story"
              title="Competitive leather-ball cricket, built for working players"
              description="Founded in 2019 by Ankit Shah, Viral and Bhavesh in Mumbai."
            />
            <div className="space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base">
              <p>
                Bharat Army Cricket Club is a passionate community of amateur cricketers based in Mumbai. The club was
                established with a vision to create a platform where cricket enthusiasts could come together and
                continue playing competitive leather-ball cricket, regardless of their professional commitments.
              </p>

              <blockquote className="rounded-2xl border-l-4 border-accent bg-ink p-5 text-white">
                <div className="flex items-start gap-3">
                  <Quote className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-display text-base font-bold italic leading-relaxed sm:text-lg">
                      “I have the skill, I have the passion, but where do I go to play? I don&apos;t have a team.”
                    </p>
                    <footer className="mt-2 text-xs font-medium text-white/60">
                      — A shared thought among aspiring cricketers in 2018–2019
                    </footer>
                  </div>
                </div>
              </blockquote>

              <p>
                Recognizing this gap, the founders took the initiative to build a cricketing community for individuals
                who had once dreamed of pursuing the sport professionally but were unable to do so because of work,
                career, or personal responsibilities.
              </p>
              <p>
                What started with just 10 players in 2019 has now grown into a thriving cricketing family of more than
                105 active members. Today, Bharat Army Cricket Club stands strong as one of Mumbai&apos;s most dedicated
                amateur cricket communities, offering members regular leather-ball matches, organized tournaments,
                professional management, and a host of exclusive club benefits.
              </p>
              <p>
                Our club is driven by a robust management team and a well-structured platform that welcomes players of
                all skill levels who share a love for the game.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink p-7 text-white">
            <img
              src={editorialCricketImage(2)}
              alt="Bharat Army Cricket Club match action"
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-ink/90 via-ink/82 to-ink/70" aria-hidden />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <TeamCrest name="Bharat Army" short="BA" tone="gold" className="h-14 w-12" />
                  <div>
                    <p className="font-display text-xl font-bold leading-none">Join the Bharat Army Family</p>
                    <p className="mt-1 text-xs text-white/65">Annual Membership · Mumbai</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                  <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
                  Open
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-white/75">
                Become a member today and bring competitive leather-ball cricket back into your weekend routine.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
                {[
                  "One-time annual membership with no match-wise fees",
                  "Regular weekend leather-ball matches & BAPL access",
                  "Indoor & outdoor net sessions + off-season fitness",
                  "Official membership ID card & customized club kit",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-white/85">
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/contact" className={buttonStyles({ variant: "accent", size: "md", className: "flex-1 justify-center" })}>
                  Enquire for Membership
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/register" className={buttonStyles({ variant: "outline-dark", size: "md", className: "justify-center" })}>
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-14 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Membership benefits"
            title="Everything included in your season"
            description="Designed so working professionals and passionate cricketers can focus purely on playing."
          />
          <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {membershipBenefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <StaggerItem key={benefit.title}>
                  <div className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition-colors hover:border-ink/40">
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-accent">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <span className="tabular-nums text-[11px] font-bold text-ink-soft">0{index + 1}</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-ink">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-xs leading-6 text-ink-soft">{benefit.description}</p>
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
            eyebrow="Club calendar"
            title="Where to find us next"
            description="Matches, outstation tours and community sessions coming up."
            action={
              <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:underline">
                News &amp; Events
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {clubEvents.map((event) => (
              <div key={event.title} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink text-accent">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold leading-tight text-ink">{event.title}</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-soft">
                    <MapPin className="h-3.5 w-3.5" />
                    {event.city} · {event.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaStrip
        eyebrow="Join the club"
        title="Join the Bharat Army Family"
        description="Enquire for annual membership and step back onto the turf for competitive weekend leather-ball cricket."
        primaryLabel="Enquire for Membership"
        primaryTo="/contact"
        secondaryLabel="Explore BAPL Tournaments"
        secondaryTo="/bapl/tournaments"
      />
    </>
  );
}
