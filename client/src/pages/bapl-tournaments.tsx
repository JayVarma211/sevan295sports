import { useEffect, useMemo, useState } from "react";
import { Building2, ChevronDown, Loader2, Search, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { TournamentCard } from "@/components/shared/tournament-card";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type Tournament } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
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
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setOpenGroups({
      open: categoryFilter !== "corporate",
      corporate: categoryFilter !== "open",
    });
  }, [categoryFilter]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    api
      .tournaments()
      .then((data) => {
        if (alive) setItems(data);
      })
      .catch((caught) => {
        if (alive) setError(caught instanceof Error ? caught.message : "Unable to load tournaments.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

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
        description="Browse all BAPL tournaments by category — Open and Corporate leagues, each with its own page and fixtures."
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "BAPL", to: "/bapl" },
          { label: "Tournaments List", to: "/bapl/tournaments" },
          { label: pageTitle },
        ]}
      />

      <section className="bg-mist py-12 lg:py-16">
        <Container>
          <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-navy-950">{visible.length}</span> tournaments across{" "}
              <span className="font-semibold text-navy-950">{categoryFilter ? "1 category" : "2 categories"}</span>
            </p>
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tournament, category or city"
                className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>

          {loading ? (
            <div className="home-card-light flex items-center justify-center rounded-2xl p-16 text-sm text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-500" />
              Loading tournaments…
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <p className="font-semibold">Could not load tournaments.</p>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className={buttonStyles({ size: "sm", className: "mt-4" })}
              >
                Try again
              </button>
            </div>
          ) : visible.length > 0 ? (
            <div className="space-y-5">
              {visibleGroups.map((group) => {
                const meta = groupMeta[group.key];
                const Icon = meta.icon;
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
                          {meta.label}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{meta.description}</span>
                      </span>
                      <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold text-navy-600">
                        {group.items.length}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-5 w-5 shrink-0 text-navy-400 transition duration-200",
                          open && "rotate-180",
                        )}
                      />
                    </button>

                    {open ? (
                      <div id={`bapl-${group.key}-panel`} className="border-t border-navy-100/70 p-4 sm:p-5">
                        {group.items.length > 0 ? (
                          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {group.items.map((tournament, index) => (
                              <TournamentCard
                                key={tournament.id}
                                tournament={toTournamentCard(tournament, index)}
                              />
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-navy-200 bg-white/60 p-8 text-center text-sm text-slate-500">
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
            <div className="home-card-light rounded-2xl border-dashed p-12 text-center">
              <p className="font-display text-2xl font-bold text-navy-950">No tournaments here yet</p>
              <p className="mt-2 text-sm text-slate-500">Try another search or check back soon.</p>
            </div>
          )}
        </Container>
      </section>

      <CtaStrip
        title="Can't find the right tournament?"
        description="Tell us your format, city and team level — we will point you to the best fit or create a custom event."
        primaryLabel="Contact us"
        primaryTo="/contact"
        secondaryLabel="Back to BAPL"
        secondaryTo="/bapl"
      />
    </>
  );
}
