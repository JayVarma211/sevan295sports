import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

const partners = [
  { initials: "AI", name: "Acticos Infotech", category: "Technology Partner", primary: true },
  { initials: "MC", name: "Mumbai Cricket", category: "Cricket Partner" },
  { initials: "WS", name: "Wankhede Stadium", category: "Venue Partner" },
  { initials: "BA", name: "Bharat Army", category: "Community Partner" },
  { initials: "PZ", name: "PlayZone", category: "Academy Partner" },
  { initials: "CC", name: "Corporate Cup", category: "Corporate Partner" },
];

export function PartnersSection() {
  return (
    <section className="relative overflow-hidden bg-mist py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-brand-500/10 blur-[100px]" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-cyan-muted/10 blur-[100px]" />
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_center,rgba(127,168,137,0.24)_0.6px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,transparent,black_28%,black_72%,transparent)]" />
      </div>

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

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((partner) => (
            <div
              key={partner.name}
              data-reveal
              data-tilt
              className={cn(
                "home-card-dark home-tilt flex min-h-[88px] items-center gap-4 rounded-2xl px-5 py-4",
                partner.primary &&
                  "border-brand-500/35 bg-gradient-to-br from-brand-700 to-forest-900",
              )}
            >
              <span
                className={cn(
                  "grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-[11px] font-extrabold tracking-wider",
                  partner.primary
                    ? "border-lime-soft/30 bg-lime-soft/15 text-white"
                    : "border-white/10 bg-white/5 text-green-sage",
                )}
              >
                {partner.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{partner.name}</p>
                <p
                  className={cn(
                    "mt-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
                    partner.primary ? "text-mint-pale/65" : "text-white/40",
                  )}
                >
                  {partner.category}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
