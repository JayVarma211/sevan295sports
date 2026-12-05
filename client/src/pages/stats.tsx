import { useEffect, useMemo, useState } from "react";
import { Award, Flame, Loader2, TrendingUp, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { api, type Leaderboards, type Standing, type Tournament } from "@/lib/api";
import { useNeonStandingsRealtime } from "@/lib/realtime-neon";
import { cn } from "@/lib/utils";

export function StatsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [standings, setStandings] = useState<Standing[]>([]);
  const [leaders, setLeaders] = useState<Leaderboards>({ runs: [], wickets: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useNeonStandingsRealtime(selectedId, () => setRefreshKey((key) => key + 1), Boolean(selectedId));

  useEffect(() => {
    let active = true;
    api
      .tournaments()
      .then((rows) => {
        if (!active) return;
        setTournaments(rows);
        const preferred = rows.find((row) => row.status === "live") ?? rows.find((row) => row.status === "upcoming") ?? rows[0];
        setSelectedId(preferred?.id ?? "");
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load tournaments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setStandings([]);
      setLeaders({ runs: [], wickets: [] });
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.standings(selectedId), api.leaderboards(selectedId)])
      .then(([nextStandings, nextLeaders]) => {
        if (!active) return;
        setStandings(nextStandings);
        setLeaders(nextLeaders);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load statistics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId, refreshKey]);

  const selected = tournaments.find((tournament) => tournament.id === selectedId) ?? null;
  const topRuns = useMemo(() => leaders.runs.filter((row) => Number(row.value) > 0), [leaders.runs]);
  const topWickets = useMemo(() => leaders.wickets.filter((row) => Number(row.value) > 0), [leaders.wickets]);

  return (
    <>
      <PageHero
        eyebrow="Numbers"
        title="Statistics"
        description="Standings, leaderboards and the performances shaping this season."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Statistics" }]}
      />

      <section className="bg-mist py-12 lg:py-16">
        <Container className="space-y-8">
          <div>
            <SectionHeading
              eyebrow="Standings"
              title="Points table"
              description="Two points for a win. Net run rate separates teams on equal points."
              action={
                <select
                  value={selectedId}
                  onChange={(event) => setSelectedId(event.target.value)}
                  className="h-10 max-w-[260px] rounded-full border border-navy-200 bg-white px-4 text-xs font-semibold text-navy-800 outline-none focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
                  aria-label="Select tournament"
                >
                  {tournaments.length === 0 ? <option value="">No tournaments</option> : null}
                  {tournaments.map((tournament) => (
                    <option key={tournament.id} value={tournament.id}>
                      {tournament.name}
                    </option>
                  ))}
                </select>
              }
            />

            <div className="overflow-hidden rounded-2xl bg-white shadow-[0_14px_40px_-30px_rgba(13,27,58,0.45)] ring-1 ring-navy-950/5">
              {loading ? (
                <div className="flex items-center justify-center p-14 text-sm text-slate-500">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
                  Loading standings…
                </div>
              ) : error ? (
                <div className="p-6 text-sm text-red-700">{error}</div>
              ) : standings.length === 0 ? (
                <div className="p-12 text-center">
                  <Trophy className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-3 font-display text-xl font-bold text-navy-900">No standings yet</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {selected ? `Standings for ${selected.name} will appear when matches are completed.` : "Create a tournament to start tracking standings."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm md:min-w-[640px]">
                    <thead className="bg-navy-50/70 text-[11px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">#</th>
                        <th className="px-3 py-3 font-semibold">Team</th>
                        <th className="hidden px-3 py-3 text-right font-semibold md:table-cell">P</th>
                        <th className="hidden px-3 py-3 text-right font-semibold md:table-cell">W</th>
                        <th className="hidden px-3 py-3 text-right font-semibold md:table-cell">L</th>
                        <th className="px-3 py-3 text-right font-semibold">Pts</th>
                        <th className="hidden px-5 py-3 text-right font-semibold md:table-cell">NRR</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standings.map((row, index) => (
                        <tr key={row.id} className={cn("transition hover:bg-navy-50/40", index > 0 && "border-t border-navy-50")}>
                          <td className="px-5 py-3.5">
                            <span className={cn("grid h-6 w-6 place-items-center rounded-md text-[11px] font-bold", index === 0 ? "bg-flame-500 text-white" : "bg-navy-50 text-navy-600")}>
                              {index + 1}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 font-semibold text-navy-900">{row.teamName}</td>
                          <td className="hidden px-3 py-3.5 text-right text-slate-600 md:table-cell">{row.played}</td>
                          <td className="hidden px-3 py-3.5 text-right text-slate-600 md:table-cell">{row.won}</td>
                          <td className="hidden px-3 py-3.5 text-right text-slate-600 md:table-cell">{row.lost}</td>
                          <td className="px-3 py-3.5 text-right font-bold text-navy-900">{row.points}</td>
                          <td className={cn("hidden px-5 py-3.5 text-right md:table-cell", row.nrr >= 0 ? "text-emerald-600" : "text-red-500")}>
                            {row.nrr >= 0 ? "+" : ""}
                            {Number(row.nrr).toFixed(3)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <LeaderCard
              title="Most runs"
              icon={Flame}
              rows={topRuns}
              suffix="runs"
              empty="Runs will appear after scoring starts."
              color="text-flame-500"
            />
            <LeaderCard
              title="Most wickets"
              icon={Award}
              rows={topWickets}
              suffix="wkts"
              empty="Wickets will appear after scoring starts."
              color="text-sky-500"
            />
          </div>

          <div className="grid gap-4 rounded-2xl border border-navy-100 bg-white p-6 sm:grid-cols-3">
            {[
              { icon: TrendingUp, label: "Top run scorer", value: topRuns[0] ? `${topRuns[0].value}` : "—", detail: topRuns[0]?.playerName ?? "No data yet" },
              { icon: Flame, label: "Leading team", value: standings[0]?.teamName ?? "—", detail: standings[0] ? `${standings[0].points} points` : "No data yet" },
              { icon: Award, label: "Top wicket taker", value: topWickets[0] ? `${topWickets[0].value}` : "—", detail: topWickets[0]?.playerName ?? "No data yet" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{item.label}</p>
                    <p className="truncate font-display text-xl font-bold text-navy-900">{item.value}</p>
                    <p className="truncate text-xs text-slate-500">{item.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Track every performance"
        description="Live scoring feeds automatically into standings, player stats and leaderboards."
        primaryLabel="See live scoring"
        primaryTo="/live"
        secondaryLabel="Register a team"
        secondaryTo="/register"
      />
    </>
  );
}

function LeaderCard({
  title,
  icon: Icon,
  rows,
  suffix,
  empty,
  color,
}: {
  title: string;
  icon: typeof Flame;
  rows: Leaderboards["runs"];
  suffix: string;
  empty: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-900">
          <Icon className={cn("h-5 w-5", color)} />
          {title}
        </h3>
        <Link to="/players" className="text-xs font-semibold text-navy-500 transition hover:text-flame-600">
          All players
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="mt-5 rounded-xl bg-navy-50 p-6 text-center text-sm text-slate-500">{empty}</p>
      ) : (
        <div className="mt-4 space-y-2">
          {rows.map((player, index) => (
            <div key={player.playerId} className="flex items-center gap-3 rounded-xl bg-navy-50 px-3.5 py-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-xs font-bold text-navy-600 ring-1 ring-navy-100">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-navy-900">{player.playerName}</p>
                <p className="truncate text-xs text-slate-500">{player.teamName}</p>
              </div>
              <span className="font-display text-xl font-bold text-navy-900">
                {player.value}
                <span className="ml-1 text-[10px] font-semibold uppercase text-slate-400">{suffix}</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
