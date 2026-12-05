import { BarChart3, LineChart, ShieldCheck, Trophy, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

type Feature = {
  icon: LucideIcon;
  title: string;
};

const features: Feature[] = [
  { icon: Trophy, title: "Easy Tournament Management" },
  { icon: BarChart3, title: "Live Ball-by-Ball Scoring" },
  { icon: Users, title: "Real-Time Leaderboards" },
  { icon: LineChart, title: "Detailed Statistics & Analytics" },
  { icon: ShieldCheck, title: "Secure & Reliable Platform" },
];

export function FeatureStrip() {
  return (
    <div className="relative z-20 -mt-16">
      <Container>
        <div
          data-reveal
          className="grid grid-cols-1 overflow-hidden rounded-xl border border-white/12 bg-[#07183a] sm:grid-cols-2 lg:grid-cols-5"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={cn(
                  "flex items-center gap-3 px-5 py-4",
                  index !== 0 && "border-t border-white/10 sm:border-t-0",
                  index % 2 === 1 && "sm:border-l sm:border-white/10 lg:border-l",
                  index !== 0 && "lg:border-l lg:border-white/10",
                  index === 0 && "sm:border-l-0",
                )}
              >
                <Icon className="h-4 w-4 shrink-0 text-flame-400" strokeWidth={1.6} />
                <p className="text-[13px] font-medium leading-snug text-slate-200">{feature.title}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
