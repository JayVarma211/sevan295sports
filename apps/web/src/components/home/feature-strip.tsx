import { BarChart3, LineChart, ShieldCheck, Trophy, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

type Feature = {
  icon: LucideIcon;
  title: string;
  tone: "flame" | "navy";
};

const features: Feature[] = [
  { icon: Trophy, title: "Easy Tournament Management", tone: "flame" },
  { icon: BarChart3, title: "Live Ball-by-Ball Scoring", tone: "navy" },
  { icon: Users, title: "Real-Time Leaderboards", tone: "navy" },
  { icon: LineChart, title: "Detailed Statistics & Analytics", tone: "navy" },
  { icon: ShieldCheck, title: "Secure & Reliable Platform", tone: "navy" },
];

export function FeatureStrip() {
  return (
    <div className="relative z-20 -mt-16">
      <Container>
        <div
          data-reveal
          className="grid grid-cols-1 overflow-hidden rounded-2xl bg-white/95 shadow-[0_24px_60px_-30px_rgba(8,18,42,0.45)] ring-1 ring-navy-950/5 backdrop-blur sm:grid-cols-2 lg:grid-cols-5"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={cn(
                  "flex items-center gap-3.5 px-5 py-5 sm:px-6",
                  index !== 0 && "border-t border-navy-100 sm:border-t-0",
                  index % 2 === 1 && "sm:border-l sm:border-navy-100 lg:border-l",
                  index !== 0 && "lg:border-l lg:border-navy-100",
                  index === 0 && "sm:border-l-0",
                )}
              >
                <span
                  className={cn(
                    "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                    feature.tone === "flame" ? "bg-flame-50 text-flame-500" : "bg-navy-50 text-navy-500",
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={1.9} />
                </span>
                <p className="max-w-[150px] text-[13px] font-semibold leading-snug text-slate-700">{feature.title}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
