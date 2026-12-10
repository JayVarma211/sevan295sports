import { useEffect, useMemo, useState } from "react";
import { Building2, ChevronDown, Search, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { TournamentCard } from "@/components/shared/tournament-card";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { EmptyState, SkeletonBlock } from "@/components/ui/states";
import { api, type Tournament } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
import { editorialCricketImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";

type GroupKey = "open" | "corporate";

const groupMeta: Record<GroupKey, { label: string; description: string; icon: LucideIcon }> = {
  open: {
    label: "Open Leagues",
    description: "Society, community and academy leagues open for team registration.",
    icon: Trophy,
  },
  corporate: {
    label: "Corporate Leagues",
    description: "Corporate leagues and company cricket events managed by ACTICOS.",
    icon: Building2,
  },
};

function tournamentCategory(tournament: Tournament): GroupKey {
  return tournament.category === "corporate" || tournament.leagueCategory === "corporate" ? "corporate" : "open";
}

export function BaplTournamentsPage() {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const categoryFilter: GroupKey | null =
    categoryParam === "corporate" || categoryParam === "open" ? categoryParam : null;

  const [items, setItems] = useState<Tournament[]>([]);
  const [query, setQuery] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({
    open: categoryFilter !== "corporate",
    corporate: categoryFilter !== "open",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setOpenGroups({
      open: categoryFilter !== "corporate",
      corporate: categoryFilter !== "open",
    });
  }, [categoryFilter]);

  useEffect(() => {
    let alive = true;
    const load = () => {
      setLoading(true);
      api
        .tournaments()
        .then((data) => {
          if (alive) setItems(data);
        })
        .catch(() => {
          if (alive) setItems([]);
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
    };
    load();
    window.addEventListener("acticos:data-updated", load);
    window.addEventListener("focus", load);
    return () => {
      alive = false;
      window.removeEventListener("acticos:data-updated", load);
      window.removeEventListener("focus", load);
    };
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((tournament) => {
      const matchesCategory = !categoryFilter || tournamentCategory(tournament) === categoryFilter;
      if (!matchesCategory) return false;
      if (!term) return true;
      return (
        tournament.name.toLowerCase().includes(term) ||
        (tournament.tournamentType ?? "").toLowerCase().includes(term) ||
        (tournament.venueCity ?? "").toLowerCase().includes(term)
      );
    });
  }, [categoryFilter, items, query]);

  const openTournaments = visible.filter((tournament) => tournamentCategory(tournament) === "open");
  const corporateTournaments = visible.filter((tournament) => tournamentCategory(tournament) === "corporate");

  const groups: { key: GroupKey; items: Tournament[] }[] = [
    { key: "open", items: openTournaments },
    { key: "corporate", items: corporateTournaments },
  ];

  const toggleGroup = (key: GroupKey) => {
    setOpenGroups((current) => ({ ...current, [key]: !current[key] }));
  };

  const visibleGroups = categoryFilter ? groups.filter((group) => group.key === categoryFilter) : groups;
  const pageTitle =
    categoryFilter === "corporate" ? "Corporate Leagues" : categoryFilter === "open" ? "Open Leagues" : "Tournaments List";

  return (
    <>
      <PageHero
        eyebrow="BAPL"
        title={pageTitle}
        description="Browse all BAPL tournaments by division — Open and Corporate leagues with complete fixtures and standings."
        backgroundImage={editorialCricketImage(4)}
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "BAPL", to: "/bapl" },
          { label: "Tournaments List", to: "/bapl/tournaments" },
          { label: pageTitle },
        ]}
      />

      <section className="bg-surface py-12 lg:py-16">
        <Container>
          <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-sm text-ink-soft">
              <span className="font-bold text-ink tabular-nums">{visible.length}</span> tournaments across{" "}
              <span className="font-bold text-ink">{categoryFilter ? "1 category" : "2 categories"}</span>
            </p>
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tournament, category or city"
                className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-soft/70 focus:border-ink"
              />
            </div>
          </div>

          {loading ? (
            <SkeletonBlock className="h-80 rounded-2xl" />
          ) : visible.length > 0 ? (
            <div className="space-y-5">
              {visibleGroups.map((group) => {
                const meta = groupMeta[group.key];
                const Icon = meta.icon;
                const open = openGroups[group.key];
                return (
                  <section key={group.key} aria-labelledby={`bapl-${group.key}-heading`} className="overflow-hidden rounded-2xl border border-line bg-white">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.key)}
                      aria-expanded={open}
                      aria-controls={`bapl-${group.key}-panel`}
                      className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-surface"
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-surface text-ink">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          id={`bapl-${group.key}-heading`}
                          className="block font-display text-xl font-bold tracking-[-0.03em] text-ink"
                        >
                          {meta.label}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-ink-soft">{meta.description}</span>
                      </span>
                      <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-ink tabular-nums">
                        {group.items.length}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-5 w-5 shrink-0 text-ink-soft transition duration-200",
                          open && "rotate-180",
                        )}
                      />
                    </button>

                    {open ? (
                      <div id={`bapl-${group.key}-panel`} className="border-t border-line bg-surface p-4 sm:p-6">
                        {group.items.length > 0 ? (
                          <div className="space-y-4">
                            {group.items.map((tournament, index) => (
                              <TournamentCard key={tournament.id} tournament={toTournamentCard(tournament, index)} />
                            ))}
                          </div>
                        ) : (
                          <div className="py-8 text-center text-sm text-ink-soft">
                            No {meta.label.toLowerCase()} match this search.
                          </div>
                        )}
                      </div>
                    ) : null}
                  </section>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No tournaments match your search"
              description="Try another search query or check back soon."
            />
          )}
        </Container>
      </section>

      <CtaStrip
        eyebrow="Find your division"
        title="Can't find the right tournament?"
        description="Tell us your format, city and squad level — we will connect you with the right division."
        primaryLabel="Contact us"
        primaryTo="/contact"
        secondaryLabel="Back to BAPL"
        secondaryTo="/bapl"
      />
    </>
  );
}
