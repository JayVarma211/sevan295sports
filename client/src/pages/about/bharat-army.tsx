import { motion } from "framer-motion";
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
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { clubStats, events } from "@/lib/site-data";
import { toneGradient } from "@/lib/tone";
import { editorialCricketImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";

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
          <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-[#071a3e]/80 px-4 py-3 backdrop-blur">
            <TeamCrest name="Bharat Army" short="BA" tone="gold" className="h-12 w-10" />
            <div>
              <p className="text-sm font-bold text-white">Mumbai Leather-Ball Club</p>
              <p className="text-xs text-slate-300">Est. 2019 · 105+ active members</p>
            </div>
          </div>
          <Link to="/contact" className={buttonStyles({ size: "md" })}>
            Enquire for Membership
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </PageHero>

      <section className="bg-mist py-10">
        <Container>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clubStats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="home-card-light rounded-2xl p-5 text-center"
              >
                <p className="font-display text-3xl font-extrabold tabular-nums text-navy-950">{stat.value}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Our story"
              title="Competitive leather-ball cricket, built for working players"
              description="Founded in 2019 by Mr. Ankit, Mr. Viral, and Mr. Bhavesh in Mumbai."
            />
            <div className="space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                Bharat Army Cricket Club is a passionate community of amateur cricketers based in Mumbai. The club was
                established with a vision to create a platform where cricket enthusiasts could come together and
                continue playing competitive leather-ball cricket, regardless of their professional commitments.
              </p>

              <blockquote className="rounded-2xl border-l-4 border-flame-500 bg-navy-950 p-5 text-white shadow-sm">
                <div className="flex items-start gap-3">
                  <Quote className="mt-0.5 h-5 w-5 shrink-0 text-flame-400" />
                  <div>
                    <p className="font-display text-base font-bold italic leading-relaxed sm:text-lg">
                      “I have the skill, I have the passion, but where do I go to play? I don't have a team.”
                    </p>
                    <footer className="mt-2 text-xs font-medium text-slate-300">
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
                all skill levels who share a love for the game. Whether you are looking to reignite your passion for
                cricket, stay active, build friendships, or simply enjoy competitive cricket on weekends, Bharat Army
                Cricket Club is the place for you.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-navy-900 bg-[#07183a] p-7 text-white shadow-sm">
            <img
              src={editorialCricketImage(2)}
              alt="Bharat Army Cricket Club match action"
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04122e] via-[#07183a]/90 to-[#07183a]/80"
            />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TeamCrest name="Bharat Army" short="BA" tone="gold" className="h-14 w-12" />
                  <div>
                    <p className="font-display text-xl font-bold leading-none">Join the Bharat Army Family</p>
                    <p className="mt-1 text-xs text-slate-300">Annual Membership · Mumbai</p>
                  </div>
                </div>
                <span className="rounded-md bg-flame-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-flame-300 ring-1 ring-flame-400/30">
                  Open
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-300">
                Become a member today and bring the thrill of competitive leather-ball cricket back into your life.
                Enquire now and our team will get in touch with you to complete the registration process.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
                {[
                  "One-time annual membership with no match-wise fees",
                  "Regular weekend leather-ball matches & BAPL access",
                  "Indoor & outdoor net sessions + off-season fitness",
                  "Official membership ID card & customized club kit",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-flame-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/contact" className={buttonStyles({ size: "md", className: "flex-1 justify-center" })}>
                  Enquire for Membership
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className={buttonStyles({ variant: "outline", size: "md", className: "justify-center" })}
                >
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-mist py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Membership benefits"
            title="Everything included in your season"
            description="Designed so working professionals and passionate cricketers can focus purely on playing."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {membershipBenefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
                  className="home-card-light flex flex-col rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-950 text-flame-400">
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <span className="text-[11px] font-bold tabular-nums text-slate-400">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-navy-950">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-slate-600">{benefit.description}</p>
                </motion.div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Club calendar"
            title="Where to find us next"
            description="Matches, outstation tours and community sessions coming up."
            action={
              <Link to="/news" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 transition hover:text-brand-800">
                News & Events
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {events.map((event) => (
              <div key={event.title} className="home-card-light flex gap-4 rounded-2xl p-5">
                <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white", toneGradient.amber)}>
                  <CalendarDays className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold leading-tight text-navy-950">{event.title}</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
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
