import { ArrowRight, Briefcase, MapPin, Radio, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";

const services: { icon: LucideIcon; title: string; description: string; to: string }[] = [
  {
    icon: Briefcase,
    title: "Tournament Management",
    description: "Scheduling, registrations, squads, fixtures and points tables handled end to end.",
    to: "/services",
  },
  {
    icon: Radio,
    title: "Live Production & Streaming",
    description: "Ball-by-ball scoring, public match centre and YouTube live links in one flow.",
    to: "/services",
  },
  {
    icon: Users,
    title: "Corporate & Community Events",
    description: "Managed cricket experiences for companies, communities and academy groups.",
    to: "/services/community-sports-events",
  },
  {
    icon: MapPin,
    title: "Venue & Match Operations",
    description: "Ground coordination, match-day operations and official scoring support.",
    to: "/contact",
  },
];

export function WhatWeDeliver() {
  return (
    <section className="bg-mist py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Services"
          title="What We Deliver"
          description="End-to-end cricket event solutions for corporates, communities and academies."
        />

        <div className="grid gap-4 lg:grid-cols-2">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.title}
                data-reveal
                data-tilt
                className="home-card-light home-tilt flex gap-5 rounded-2xl p-6 sm:p-7"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-700">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-[17px] font-bold tracking-[-0.02em] text-navy-950">{service.title}</h3>
                  <p className="mt-2 text-[13px] leading-7 text-slate-500">{service.description}</p>
                  <Link
                    to={service.to}
                    className="group mt-3 inline-flex items-center gap-1.5 text-[11px] font-extrabold text-brand-700 transition hover:text-brand-800"
                  >
                    Learn more
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
