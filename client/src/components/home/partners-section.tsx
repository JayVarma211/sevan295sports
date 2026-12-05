import { ArrowRight, Building2, Cpu, MapPin, ShieldCheck, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";

const partners = [
  { icon: Cpu, logo: "/brand/acticos-sports-events-light.png", name: "Acticos Infotech", category: "Technology Partner" },
  { icon: Trophy, name: "Mumbai Cricket", category: "Cricket Partner" },
  { icon: MapPin, name: "Wankhede Stadium", category: "Venue Partner" },
  { icon: Users, name: "Bharat Army", category: "Community Partner" },
  { icon: ShieldCheck, name: "PlayZone", category: "Academy Partner" },
  { icon: Building2, name: "Corporate Cup", category: "Corporate Partner" },
];

export function PartnersSection() {
  return (
    <section className="relative overflow-hidden bg-mist py-20 lg:py-24">
      <Container className="relative">
        <SectionHeading
          eyebrow="Collaborations"
          title="Partners & Collaborations"
          description="Building better cricket experiences with technology, venue and community partners."
          action={
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800"
            >
              Become a partner
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        <div className="grid divide-y divide-white/10 overflow-hidden rounded-2xl border border-navy-900 bg-navy-950 sm:grid-cols-2 sm:divide-x lg:grid-cols-3 lg:divide-y-0">
          {partners.map((partner) => {
            const Icon = partner.icon;
            return (
              <div
                key={partner.name}
                className="flex min-h-[96px] items-center gap-4 border-b border-white/10 px-6 py-5 transition-colors hover:bg-white/[0.03] lg:[&:nth-last-child(-n+3)]:border-b-0"
              >
                {partner.logo ? (
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="h-9 w-auto max-w-[96px] shrink-0 object-contain"
                  />
                ) : (
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-flame-400">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{partner.name}</p>
                  <p className="mt-1 text-xs font-medium text-slate-400">{partner.category}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
