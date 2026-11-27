import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Award, Flame, Loader2, Search } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type Leaderboards, type Player } from "@/lib/api";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const roleStyles: Record<string, string> = {
  batter: "bg-flame-50 text-flame-700 ring-flame-200",
  bowler: "bg-sky-50 text-sky-700 ring-sky-200",
  all_rounder: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  wicketkeeper: "bg-violet-50 text-violet-700 ring-violet-200",
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [leaders, setLeaders] = useState<Leaderboards>({ runs: [], wickets: [] });
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.players(), api.leaderboards()])
      .then(([nextPlayers, nextLeaders]) => {
        if (!active) return;
        setPlayers(nextPlayers);
        setLeaders(nextLeaders);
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

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return players;
    return players.filter(
      (player) =>
        player.name.toLowerCase().includes(term) ||
        (player.teamName ?? "").toLowerCase().includes(term) ||
        player.role.toLowerCase().includes(term),
    );
  }, [players, query]);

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

      <section className="bg-[#f3f6fc] py-12 lg:py-16">
        <Container className="grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:items-start">
          <div className="min-w-0">
            <SectionHeading
              eyebrow="Registered players"
              title="Season roster"
              className="mb-5"
              action={
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search players or teams"
                    className="h-10 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
                  />
                </div>
              }
            />
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy-950/5">
              {loading ? (
                <div className="flex items-center justify-center p-12 text-sm text-slate-500">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
                  Loading players…
                </div>
              ) : error ? (
                <div className="p-6 text-sm text-red-700">{error}</div>
              ) : visible.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="font-display text-2xl font-bold text-navy-900">No players found</p>
                  <p className="mt-2 text-sm text-slate-500">Registered players will appear here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm md:min-w-[560px]">
                    <thead className="bg-navy-50/60 text-[11px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Player</th>
                        <th className="px-3 py-3 font-semibold">Team</th>
                        <th className="hidden px-3 py-3 font-semibold md:table-cell">Role</th>
                        <th className="hidden px-5 py-3 text-right font-semibold md:table-cell">Jersey</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((player, index) => (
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
                              <span className="font-semibold text-navy-900">{player.name}</span>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 text-slate-600">{player.teamName ?? "Free agent"}</td>
                          <td className="hidden px-3 py-3.5 md:table-cell">
                            <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", roleStyles[player.role] ?? "bg-navy-50 text-navy-600 ring-navy-200")}>
                              {titleCase(player.role.replace("_", " "))}
                            </span>
                          </td>
                          <td className="hidden px-5 py-3.5 text-right text-slate-500 md:table-cell">
                            {player.jerseyNumber ? `#${player.jerseyNumber}` : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-900">
                <Flame className="h-5 w-5 text-flame-500" />
                Top run scorers
              </h3>
              {topRuns.length > 0 ? (
                <div className="mt-4 space-y-2.5">
                  {topRuns.slice(0, 5).map((player, index) => (
                    <div key={player.playerId} className="flex items-center gap-3">
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-navy-50 text-[11px] font-bold text-navy-600">{index + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy-900">{player.playerName}</p>
                        <p className="truncate text-xs text-slate-500">{player.teamName}</p>
                      </div>
                      <span className="font-display text-lg font-bold text-navy-900">{player.value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-[#f7f9fe] p-5 text-center text-sm text-slate-500">Runs will appear after scoring starts.</p>
              )}
              <Link to="/stats" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-600 transition hover:text-flame-600">
                Full leaderboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-900">
                <Award className="h-5 w-5 text-sky-500" />
                Top wicket takers
              </h3>
              {topWickets.length > 0 ? (
                <div className="mt-4 space-y-2.5">
                  {topWickets.slice(0, 5).map((player, index) => (
                    <div key={player.playerId} className="flex items-center gap-3">
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-navy-50 text-[11px] font-bold text-navy-600">{index + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy-900">{player.playerName}</p>
                        <p className="truncate text-xs text-slate-500">{player.teamName}</p>
                      </div>
                      <span className="font-display text-lg font-bold text-navy-900">{player.value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-[#f7f9fe] p-5 text-center text-sm text-slate-500">Wickets will appear after scoring starts.</p>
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
