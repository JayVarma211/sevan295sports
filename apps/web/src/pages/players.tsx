import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Award, Flame, Loader2, Search } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type Leaderboards, type Player, type PlayerStats } from "@/lib/api";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const roleStyles: Record<string, string> = {
  batter: "bg-flame-50 text-flame-700 ring-flame-200",
  bowler: "bg-sky-50 text-sky-700 ring-sky-200",
  all_rounder: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  wicketkeeper: "bg-violet-50 text-violet-700 ring-violet-200",
};

const roleOptions = [
  { value: "all", label: "All roles" },
  { value: "batter", label: "Batters" },
  { value: "bowler", label: "Bowlers" },
  { value: "all_rounder", label: "All-rounders" },
  { value: "wicketkeeper", label: "Wicketkeepers" },
] as const;

const sortOptions = [
  { value: "runs", label: "Most runs" },
  { value: "wickets", label: "Most wickets" },
  { value: "average", label: "Best average" },
  { value: "strikeRate", label: "Best strike rate" },
  { value: "economy", label: "Best economy" },
] as const;

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function statNumber(value: number | undefined) {
  return typeof value === "number" ? value : 0;
}

export function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [stats, setStats] = useState<PlayerStats[]>([]);
  const [leaders, setLeaders] = useState<Leaderboards>({ runs: [], wickets: [] });
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("runs");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.players(), api.leaderboards(), api.playerStatsList()])
      .then(([nextPlayers, nextLeaders, nextStats]) => {
        if (!active) return;
        setPlayers(nextPlayers);
        setLeaders(nextLeaders);
        setStats(nextStats);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load players.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const statsMap = useMemo(() => new Map(stats.map((row) => [row.playerId, row])), [stats]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const rows = players.filter((player) => {
      const matchesQuery =
        !term ||
        player.name.toLowerCase().includes(term) ||
        (player.teamName ?? "").toLowerCase().includes(term) ||
        player.role.toLowerCase().includes(term);
      const matchesRole = roleFilter === "all" || player.role === roleFilter;
      return matchesQuery && matchesRole;
    });

    return rows.sort((a, b) => {
      const aStats = statsMap.get(a.id);
      const bStats = statsMap.get(b.id);
      const value = (row: PlayerStats | undefined) => {
        if (!row) return 0;
        if (sortBy === "wickets") return row.wickets;
        if (sortBy === "average") return row.average;
        if (sortBy === "strikeRate") return row.strikeRate;
        if (sortBy === "economy") return row.economy ? 1 / row.economy : 0;
        return row.runs;
      };
      return value(bStats) - value(aStats);
    });
  }, [players, query, roleFilter, sortBy, statsMap]);

  const topRuns = leaders.runs.filter((row) => Number(row.value) > 0);
  const topWickets = leaders.wickets.filter((row) => Number(row.value) > 0);

  return (
    <>
      <PageHero
        eyebrow="Player directory"
        title="Players"
        description="The batters, bowlers and all-rounders lighting up ACTICOS tournaments this season."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Players" }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/register" className={buttonStyles({ size: "md" })}>
            Create player profile
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/stats" className={buttonStyles({ variant: "outline", size: "md" })}>
            Leaderboards
          </Link>
        </div>
      </PageHero>

      <section className="bg-mist py-12 lg:py-16">
        <Container className="grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:items-start">
          <div className="min-w-0">
            <SectionHeading
              eyebrow="Registered players"
              title="Season roster"
              className="mb-5"
              action={
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <select
                    value={roleFilter}
                    onChange={(event) => setRoleFilter(event.target.value)}
                    className="h-10 rounded-full border border-navy-200 bg-white px-4 text-xs font-semibold text-navy-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                    aria-label="Filter by role"
                  >
                    {roleOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="h-10 rounded-full border border-navy-200 bg-white px-4 text-xs font-semibold text-navy-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                    aria-label="Sort players"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search players"
                      className="h-10 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                </div>
              }
            />
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy-950/5">
              {loading ? (
                <div className="flex items-center justify-center p-12 text-sm text-slate-500">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-500" />
                  Loading players…
                </div>
              ) : error ? (
                <div className="p-6 text-sm text-red-700">{error}</div>
              ) : visible.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="font-display text-2xl font-bold text-navy-950">No players found</p>
                  <p className="mt-2 text-sm text-slate-500">Registered players will appear here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm md:min-w-[860px]">
                    <thead className="bg-navy-50/60 text-[11px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Player</th>
                        <th className="hidden px-3 py-3 font-semibold md:table-cell">Team</th>
                        <th className="hidden px-3 py-3 font-semibold lg:table-cell">Role</th>
                        <th className="px-3 py-3 text-right font-semibold">M</th>
                        <th className="px-3 py-3 text-right font-semibold">Runs</th>
                        <th className="px-3 py-3 text-right font-semibold">Avg</th>
                        <th className="hidden px-3 py-3 text-right font-semibold sm:table-cell">SR</th>
                        <th className="px-5 py-3 text-right font-semibold">Wkts</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((player, index) => {
                        const playerStats = statsMap.get(player.id);
                        return (
                          <tr key={player.id} className={cn("transition hover:bg-navy-50/40", index > 0 && "border-t border-navy-50")}>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                {player.photoUrl ? (
                                  <img src={player.photoUrl} alt={player.name} className="h-8 w-8 rounded-full object-cover" />
                                ) : (
                                  <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-100 font-display text-xs font-bold text-navy-700">
                                    {initials(player.name)}
                                  </span>
                                )}
                                <span className="min-w-0">
                                  <Link to={`/players/${player.id}`} className="block truncate font-semibold text-navy-950 transition hover:text-brand-700">
                                    {player.name}
                                  </Link>
                                  <span className="block truncate text-[10px] text-slate-400">
                                    {player.teamName ?? "Free agent"}
                                  </span>
                                </span>
                              </div>
                            </td>
                            <td className="hidden px-3 py-3.5 text-slate-600 md:table-cell">{player.teamName ?? "Free agent"}</td>
                            <td className="hidden px-3 py-3.5 lg:table-cell">
                              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", roleStyles[player.role] ?? "bg-navy-50 text-navy-600 ring-navy-200")}>
                                {titleCase(player.role.replace("_", " "))}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 text-right text-slate-600">{statNumber(playerStats?.matches)}</td>
                            <td className="px-3 py-3.5 text-right font-bold text-navy-950">{statNumber(playerStats?.runs)}</td>
                            <td className="px-3 py-3.5 text-right text-slate-600">
                              {playerStats && playerStats.average > 0 ? playerStats.average.toFixed(2) : "—"}
                            </td>
                            <td className="hidden px-3 py-3.5 text-right text-slate-600 sm:table-cell">
                              {playerStats && playerStats.strikeRate > 0 ? playerStats.strikeRate.toFixed(1) : "—"}
                            </td>
                            <td className="px-5 py-3.5 text-right font-bold text-navy-950">{statNumber(playerStats?.wickets)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-950">
                <Flame className="h-5 w-5 text-brand-600" />
                Top run scorers
              </h3>
              {topRuns.length > 0 ? (
                <div className="mt-4 space-y-2.5">
                  {topRuns.slice(0, 5).map((player, index) => (
                    <Link key={player.playerId} to={`/players/${player.playerId}`} className="flex items-center gap-3 rounded-xl px-1 py-1 transition hover:bg-navy-50">
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-navy-50 text-[11px] font-bold text-navy-600">{index + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy-950">{player.playerName}</p>
                        <p className="truncate text-xs text-slate-500">{player.teamName}</p>
                      </div>
                      <span className="font-display text-lg font-bold text-navy-950">{player.value}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-navy-50 p-5 text-center text-sm text-slate-500">Runs will appear after scoring starts.</p>
              )}
              <Link to="/stats" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 transition hover:text-brand-800">
                Full leaderboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-950">
                <Award className="h-5 w-5 text-cyan-muted" />
                Top wicket takers
              </h3>
              {topWickets.length > 0 ? (
                <div className="mt-4 space-y-2.5">
                  {topWickets.slice(0, 5).map((player, index) => (
                    <Link key={player.playerId} to={`/players/${player.playerId}`} className="flex items-center gap-3 rounded-xl px-1 py-1 transition hover:bg-navy-50">
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-navy-50 text-[11px] font-bold text-navy-600">{index + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy-950">{player.playerName}</p>
                        <p className="truncate text-xs text-slate-500">{player.teamName}</p>
                      </div>
                      <span className="font-display text-lg font-bold text-navy-950">{player.value}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-navy-50 p-5 text-center text-sm text-slate-500">Wickets will appear after scoring starts.</p>
              )}
            </div>
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Get your performances noticed"
        description="Create a player profile, link it to your team and keep your stats updated through every tournament."
        primaryLabel="Create profile"
        primaryTo="/register"
        secondaryLabel="View teams"
        secondaryTo="/teams"
      />
    </>
  );
}
