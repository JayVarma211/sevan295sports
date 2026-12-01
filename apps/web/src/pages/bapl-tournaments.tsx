import { useEffect, useMemo, useState } from "react";
import { Building2, CalendarDays, ChevronRight, Loader2, Search, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type League, type Tournament } from "@/lib/api";
import { cn } from "@/lib/utils";

type GroupKey = string;

const groupMeta: Record<string, { label: string; description: string; icon: LucideIcon }> = {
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

function categoryMeta(category: string) {
  const known = groupMeta[category];
  if (known) return known;
  const label = category
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
  return {
    label: label.endsWith("Leagues") ? label : `${label} Leagues`,
    description: "BAPL leagues managed by ACTICOS Sports and Events.",
    icon: Trophy,
  };
}

function sortCategories(a: string, b: string) {
  if (a === "corporate") return -1;
  if (b === "corporate") return 1;
  return a.localeCompare(b);
}

function tournamentCountLabel(count: number) {
  return count === 1 ? "1 tournament" : `${count} tournaments`;
}

export function BaplTournamentsPage() {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const categoryFilter: GroupKey | null = categoryParam && categoryParam.trim() ? categoryParam : null;

  const [leagues, setLeagues] = useState<League[]>([]);
  const [items, setItems] = useState<Tournament[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    Promise.all([api.leagues(), api.tournaments()])
      .then(([nextLeagues, nextTournaments]) => {
        if (!alive) return;
        setLeagues(nextLeagues);
        setItems(nextTournaments);
      })
      .catch((caught) => {
        if (alive) setError(caught instanceof Error ? caught.message : "Unable to load leagues.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const term = query.trim().toLowerCase();

  const tournamentsByLeague = useMemo(() => {
    const map = new Map<string, Tournament[]>();
    for (const tournament of items) {
      if (!tournament.leagueId) continue;
      const list = map.get(tournament.leagueId) ?? [];
      list.push(tournament);
      map.set(tournament.leagueId, list);
    }
    return map;
  }, [items]);

  const sections = useMemo(() => {
    const categories = Array.from(new Set(leagues.map((league) => league.category)))
      .filter((category) => !categoryFilter || category === categoryFilter)
      .sort(sortCategories);
    return categories.map((key) => {
      const all = leagues.filter((league) => league.category === key);
      const rows = all
        .map((league) => {
          const leagueTournaments = tournamentsByLeague.get(league.id) ?? [];
          const matchesQuery =
            !term ||
            league.code.toLowerCase().includes(term) ||
            league.name.toLowerCase().includes(term) ||
            league.fullName.toLowerCase().includes(term) ||
            leagueTournaments.some((tournament) => tournament.name.toLowerCase().includes(term));
          return { league, tournaments: leagueTournaments, matchesQuery };
        })
        .filter((row) => row.matchesQuery);
      return { key, ...categoryMeta(key), rows, leagueCount: all.length };
    });
  }, [categoryFilter, leagues, term, tournamentsByLeague]);

  const unassigned = useMemo(() => {
    return items.filter((tournament) => {
      if (tournament.leagueId) return false;
      if (!term) return true;
      return tournament.name.toLowerCase().includes(term);
    });
  }, [items, term]);

  const visibleLeagueCount = sections.reduce((total, section) => total + section.rows.length, 0);
  const pageTitle = categoryFilter ? categoryMeta(categoryFilter).label : "Tournaments List";

  return (
    <>
      <PageHero
        eyebrow="BAPL"
        title={pageTitle}
        description="Every tournament now belongs to a BAPL league — browse open and corporate leagues and open the exact league you need."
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
              <span className="font-semibold text-navy-950">{visibleLeagueCount}</span> leagues ·{" "}
              <span className="font-semibold text-navy-950">{items.length}</span> tournaments
              {categoryFilter ? " in this category" : " across both categories"}
            </p>
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search league or tournament"
                className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>

          {loading ? (
            <div className="home-card-light flex items-center justify-center rounded-2xl p-16 text-sm text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-500" />
              Loading leagues…
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <p className="font-semibold">Could not load leagues.</p>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className={buttonStyles({ size: "sm", className: "mt-4" })}
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <section key={section.key} aria-labelledby={`bapl-${section.key}-heading`}>
                    <SectionHeading
                      eyebrow={`${section.leagueCount} ${section.leagueCount === 1 ? "league" : "leagues"}`}
                      title={section.label}
                      description={section.description}
                      className="mb-5"
                      action={
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-700">
                          <Icon className="h-5 w-5" strokeWidth={1.8} />
                        </span>
                      }
                    />

                    {section.rows.length > 0 ? (
                      <div className="grid gap-4 lg:grid-cols-2">
                        {section.rows.map(({ league, tournaments }) => (
                          <article key={league.id} className="home-card-light rounded-2xl p-5">
                            <div className="flex items-start gap-4">
                              {league.logoUrl ? (
                                <img
                                  src={league.logoUrl}
                                  alt={league.fullName}
                                  className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-navy-100"
                                />
                              ) : (
                                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand-500/10 font-display text-sm font-extrabold text-brand-700">
                                  {league.code.slice(0, 2)}
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">{league.code}</p>
                                <h3 className="mt-1 font-display text-lg font-extrabold leading-tight tracking-[-0.03em] text-navy-950">
                                  {league.name}
                                </h3>
                                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{league.fullName}</p>
                              </div>
                              <Link
                                to={`/bapl/leagues/${league.slug}`}
                                aria-label={`Open ${league.code}`}
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-600 transition hover:bg-navy-100 hover:text-navy-950"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Link>
                            </div>

                            <div className="mt-4 border-t border-navy-100/70 pt-3">
                              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                <span>{tournamentCountLabel(tournaments.length)}</span>
                                <Link to={`/bapl/leagues/${league.slug}`} className="text-brand-700 hover:text-brand-800">
                                  League page
                                </Link>
                              </div>
                              {tournaments.length > 0 ? (
                                <ul className="mt-2 space-y-1">
                                  {tournaments.slice(0, 4).map((tournament) => (
                                    <li key={tournament.id}>
                                      <Link
                                        to={`/tournaments/${tournament.slug}`}
                                        className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition hover:bg-navy-50"
                                      >
                                        <span className="min-w-0 truncate text-sm font-semibold text-navy-900">{tournament.name}</span>
                                        <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                          <CalendarDays className="h-3 w-3" />
                                          {tournament.status}
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-2 rounded-lg bg-navy-50 px-3 py-2 text-xs text-slate-500">
                                  Fixtures coming soon.
                                </p>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="home-card-light rounded-2xl border-dashed p-10 text-center text-sm text-slate-500">
                        No {section.label.toLowerCase()} match this search.
                      </div>
                    )}
                  </section>
                );
              })}

              {unassigned.length > 0 ? (
                <section aria-labelledby="bapl-unassigned-heading" className={cn("rounded-2xl border border-dashed border-navy-200 bg-white/70 p-6")}>
                  <h2 id="bapl-unassigned-heading" className="font-display text-lg font-bold text-navy-950">
                    Tournaments awaiting league assignment
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    These tournaments are not linked to a BAPL league yet. Assign a league from the admin panel to move them into a category.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {unassigned.map((tournament) => (
                      <Link
                        key={tournament.id}
                        to={`/tournaments/${tournament.slug}`}
                        className="rounded-full bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-700 transition hover:bg-navy-100"
                      >
                        {tournament.name}
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}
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
