import { motion } from "framer-motion";
import { ArrowRight, Briefcase, MapPin, Radio, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";
import { editorialCricketImage } from "@/lib/tournament-images";

const services: { icon: LucideIcon; title: string; description: string; to: string; image: string }[] = [
  {
    icon: Briefcase,
    title: "Tournament Management",
    description: "Scheduling, registrations, squads, fixtures and points tables handled end to end.",
    to: "/services",
    image: editorialCricketImage(2),
  },
  {
    icon: Radio,
    title: "Live Production & Streaming",
    description: "Ball-by-ball scoring, public match centre and YouTube live links in one flow.",
    to: "/services",
    image: editorialCricketImage(0),
  },
  {
    icon: Users,
    title: "Corporate & Community Events",
    description: "Managed cricket experiences for companies, communities and academy groups.",
    to: "/services/community-sports-events",
    image: editorialCricketImage(1),
  },
  {
    icon: MapPin,
    title: "Venue & Match Operations",
    description: "Ground coordination, match-day operations and official scoring support.",
    to: "/contact",
    image: editorialCricketImage(3),
  },
];

export function WhatWeDeliver() {
  return (
    <section className="relative overflow-hidden bg-mist py-20 lg:py-24">
      <Container className="relative">
        <SectionHeading
          eyebrow="Services"
          title="What We Deliver"
          description="End-to-end cricket event solutions for corporates, communities and academies."
        />

        <div className="grid gap-5 lg:grid-cols-2">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="home-card-light group flex flex-col overflow-hidden rounded-xl sm:flex-row"
              >
                <div className="relative h-40 w-full shrink-0 overflow-hidden bg-navy-950 sm:h-auto sm:w-44">
                  <img
                    src={service.image}
                    alt={service.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-navy-950/15 to-transparent sm:bg-gradient-to-r" />
                  <span className="absolute left-3.5 top-3.5 grid h-10 w-10 place-items-center rounded-xl bg-navy-950/85 text-flame-400 ring-1 ring-white/15 backdrop-blur-sm">
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-[18px] font-bold tracking-[-0.02em] text-navy-950">{service.title}</h3>
                    <p className="mt-2 text-[13px] leading-6 text-slate-500">{service.description}</p>
                  </div>
                  <Link
                    to={service.to}
                    className="mt-4 inline-flex w-fit items-center gap-1.5 text-[12px] font-extrabold text-brand-700 transition hover:text-brand-800"
                  >
                    Learn more
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
