import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { TournamentCard } from "@/components/shared/tournament-card";
import type { Tournament } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
import { cn } from "@/lib/utils";

type GroupKey = "open" | "corporate";

function isCorporate(tournament: Tournament) {
  const text = `${tournament.tournamentType ?? ""} ${tournament.name} ${tournament.category ?? ""}`.toLowerCase();
  return text.includes("corporate");
}

export function BaplTournamentGroups({ tournaments }: { tournaments: Tournament[] }) {
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({ open: true, corporate: true });

  const groups: { key: GroupKey; label: string; description: string; items: Tournament[] }[] = [
    {
      key: "open",
      label: "Open Leagues",
      description: "Society, community, and academy leagues open for team registration.",
      items: tournaments.filter((tournament) => !isCorporate(tournament)),
    },
    {
      key: "corporate",
      label: "Corporate Leagues",
      description: "Corporate leagues and company cricket events managed by ACTICOS.",
      items: tournaments.filter(isCorporate),
    },
  ];

  const toggleGroup = (key: GroupKey) => {
    setOpenGroups((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <div className="divide-y divide-line border-y border-line">
      {groups.map((group) => {
        const open = openGroups[group.key];
        return (
          <section key={group.key} aria-labelledby={`bapl-${group.key}-heading`} className="py-2">
            <button
              type="button"
              onClick={() => toggleGroup(group.key)}
              aria-expanded={open}
              aria-controls={`bapl-${group.key}-panel`}
              className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:opacity-80"
            >
              <div className="min-w-0 flex-1">
                <h2
                  id={`bapl-${group.key}-heading`}
                  className="font-display text-2xl font-bold tracking-[-0.03em] text-ink"
                >
                  {group.label}
                </h2>
                <p className="mt-1 text-sm text-ink-soft">{group.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-display text-sm font-bold text-ink-soft tabular-nums">
                  {group.items.length}
                </span>
                <ChevronDown
                  className={cn("h-5 w-5 shrink-0 text-ink transition duration-200", open && "rotate-180")}
                />
              </div>
            </button>

            {open ? (
              <div id={`bapl-${group.key}-panel`} className="pb-6">
                {group.items.length > 0 ? (
                  <div className="space-y-4 pt-2">
                    {group.items.map((tournament, index) => (
                      <TournamentCard key={tournament.id} tournament={toTournamentCard(tournament, index)} />
                    ))}
                  </div>
                ) : (
                  <p className="border-t border-line py-8 text-sm text-ink-soft">
                    No {group.label.toLowerCase()} match this search.
                  </p>
                )}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
