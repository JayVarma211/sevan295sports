import { useEffect, useRef } from "react";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";

type WhyCounts = {
  tournaments: number;
  players: number;
  teams: number;
  cities: number;
};

const reasons = [
  {
    number: "01",
    title: "Real-Time Experience",
    description: "Every ball updates scores, scorecards and leaderboards instantly across the platform.",
  },
  {
    number: "02",
    title: "End-to-End Platform",
    description: "From tournament registration to the final result, everything stays in one connected system.",
  },
  {
    number: "03",
    title: "Reliable & Transparent",
    description: "Role-based access, audit logs and consistent match data you can trust.",
  },
];

export function WhyActicos({ counts }: { counts: WhyCounts }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-count]"));
    if (nodes.length === 0) return;

    const setFinal = () => {
      nodes.forEach((node) => {
        node.textContent = String(Number(node.dataset.count ?? 0));
      });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFinal();
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1100;
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          nodes.forEach((node) => {
            const target = Number(node.dataset.count ?? 0);
            node.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
          });
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(root);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [counts.tournaments, counts.players, counts.teams, counts.cities]);

  const stats = [
    { label: "Tournaments", value: counts.tournaments },
    { label: "Players", value: counts.players },
    { label: "Teams", value: counts.teams },
    { label: "Cities", value: counts.cities },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[linear-gradient(135deg,#031b2b,#0e2a1d_58%,#143d2a)] py-20 text-white lg:py-24"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -right-20 top-0 h-80 w-80 rounded-full bg-brand-500/10 blur-[110px]" />
        <div className="absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-cyan-muted/10 blur-[110px]" />
      </div>

      <Container className="relative">
        <SectionHeading
          dark
          eyebrow="Why ACTICOS"
          title="Built for serious cricket. Designed for everyone."
          description="One platform for organizers, scorers, players and fans — reliable from registration to result."
        />

        <div className="grid gap-4 lg:grid-cols-3">
          {reasons.map((reason) => (
            <article
              key={reason.number}
              data-reveal
              data-tilt
              className="home-card-dark home-tilt rounded-2xl p-6"
            >
              <p className="text-[11px] font-extrabold tracking-[0.15em] text-green-sage">{reason.number}</p>
              <h3 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-white">{reason.title}</h3>
              <p className="mt-2 text-xs leading-7 text-white/50">{reason.description}</p>
            </article>
          ))}
        </div>

        <div data-reveal className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="home-card-dark rounded-2xl px-4 py-6 text-center">
              <strong
                data-count={stat.value}
                className="block font-display text-3xl font-extrabold leading-none tracking-[-0.04em] text-mint-pale"
              >
                0
              </strong>
              <span className="mt-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-white/45">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
