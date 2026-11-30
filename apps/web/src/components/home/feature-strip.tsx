import { BarChart3, LineChart, ShieldCheck, Trophy, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

type Feature = {
  icon: LucideIcon;
  title: string;
  tone: "lime" | "cyan";
};

const features: Feature[] = [
  { icon: Trophy, title: "Easy Tournament Management", tone: "lime" },
  { icon: BarChart3, title: "Live Ball-by-Ball Scoring", tone: "cyan" },
  { icon: Users, title: "Real-Time Leaderboards", tone: "cyan" },
  { icon: LineChart, title: "Detailed Statistics & Analytics", tone: "cyan" },
  { icon: ShieldCheck, title: "Secure & Reliable Platform", tone: "cyan" },
];

export function FeatureStrip() {
  return (
    <div className="relative z-20 -mt-16">
      <Container>
        <div
          data-reveal
          className="grid grid-cols-1 overflow-hidden rounded-[20px] border border-aqua/25 bg-gradient-to-br from-ink/95 via-deep-teal/95 to-ink/95 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.55)] backdrop-blur-[18px] sm:grid-cols-2 lg:grid-cols-5"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={cn(
                  "flex items-center gap-3.5 px-5 py-5 sm:px-6",
                  index !== 0 && "border-t border-white/10 sm:border-t-0",
                  index % 2 === 1 && "sm:border-l sm:border-white/10 lg:border-l",
                  index !== 0 && "lg:border-l lg:border-white/10",
                  index === 0 && "sm:border-l-0",
                )}
              >
                <span
                  className={cn(
                    "grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1",
                    feature.tone === "lime"
                      ? "bg-flame-500/15 text-flame-400 ring-flame-500/25"
                      : "bg-aqua/10 text-aqua ring-aqua/20",
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={1.9} />
                </span>
                <p className="max-w-[155px] text-[13px] font-semibold leading-snug text-white/80">{feature.title}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
