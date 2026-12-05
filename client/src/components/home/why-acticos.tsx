import { motion } from "framer-motion";
import { Layers, ShieldCheck, Zap } from "lucide-react";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";

const reasons = [
  {
    number: "01",
    icon: Zap,
    title: "Real-time match engine",
    description: "Every ball updates scores, scorecards and leaderboards instantly across the platform.",
  },
  {
    number: "02",
    icon: Layers,
    title: "End-to-end tournament workflow",
    description: "From team registration and scheduling to the final result, everything stays in one connected system.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Reliable and transparent data",
    description: "Role-based access, audit logs and consistent match records for organizers, scorers and players.",
  },
];

export function WhyActicos(_props?: { counts?: unknown }) {
  return (
    <section className="relative overflow-hidden bg-[#061533] py-20 text-white lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 hero-grid opacity-40" />
        <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
      </div>

      <Container className="relative">
        <SectionHeading
          dark
          eyebrow="Why ACTICOS"
          title="Built for serious cricket. Designed for everyone."
          description="One platform for organizers, scorers, players and fans — reliable from registration to result."
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="grid divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#0a1f47] md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <div key={reason.number} className="flex flex-col justify-between p-7 transition-colors hover:bg-white/[0.03] sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-navy-950 text-flame-400">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="font-display text-xs font-bold tabular-nums text-slate-400">
                      {reason.number}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold leading-snug text-white">
                    {reason.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {reason.description}
                  </p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}
