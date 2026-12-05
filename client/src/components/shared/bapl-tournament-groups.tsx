import { useState } from "react";
import { Building2, ChevronDown, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { TournamentCard } from "@/components/shared/tournament-card";
import type { Tournament } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
import { cn } from "@/lib/utils";

type GroupKey = "open" | "corporate";

function isCorporate(tournament: Tournament) {
  const text = `${tournament.tournamentType ?? ""} ${tournament.name}`.toLowerCase();
  return text.includes("corporate");
}

export function BaplTournamentGroups({ tournaments }: { tournaments: Tournament[] }) {
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({ open: true, corporate: true });

  const groups: { key: GroupKey; label: string; description: string; icon: LucideIcon; items: Tournament[] }[] = [
    {
      key: "open",
      label: "Open Leagues",
      description: "Society, community and academy leagues open for team registration.",
      icon: Trophy,
      items: tournaments.filter((tournament) => !isCorporate(tournament)),
    },
    {
      key: "corporate",
      label: "Corporate Leagues",
      description: "Corporate leagues and company cricket events managed by ACTICOS.",
      icon: Building2,
      items: tournaments.filter(isCorporate),
    },
  ];

  const toggleGroup = (key: GroupKey) => {
    setOpenGroups((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <div className="space-y-5">
      {groups.map((group) => {
        const Icon = group.icon;
        const open = openGroups[group.key];
        return (
          <section key={group.key} aria-labelledby={`bapl-${group.key}-heading`}>
            <button
              type="button"
              onClick={() => toggleGroup(group.key)}
              aria-expanded={open}
              aria-controls={`bapl-${group.key}-panel`}
              className={cn(
                "home-card-light flex w-full items-center gap-4 rounded-2xl p-5 text-left transition",
                open && "rounded-b-none",
              )}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-700">
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  id={`bapl-${group.key}-heading`}
                  className="block font-display text-xl font-bold tracking-[-0.03em] text-navy-950"
                >
                  {group.label}
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">{group.description}</span>
              </span>
              <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold text-navy-600">
                {group.items.length}
              </span>
              <ChevronDown
                className={cn("h-5 w-5 shrink-0 text-navy-400 transition duration-200", open && "rotate-180")}
              />
            </button>

            {open ? (
              <div id={`bapl-${group.key}-panel`} className="border-t border-navy-100/70 p-4 sm:p-5">
                {group.items.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((tournament, index) => (
                      <TournamentCard key={tournament.id} tournament={toTournamentCard(tournament, index)} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-navy-200 bg-white/60 p-8 text-center text-sm text-slate-500">
                    No {group.label.toLowerCase()} match this search.
                  </div>
                )}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
