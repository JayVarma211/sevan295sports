import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowLeft, CalendarDays, Loader2, MapPin, Target, Trophy, Youtube } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type MatchDetail, type Player, type ScoringEvent } from "@/lib/api";
import { formatDateTime, safeYoutubeUrl, titleCase } from "@/lib/format";
import { useMatchRealtime } from "@/lib/realtime";
import { useNeonMatchRealtime } from "@/lib/realtime-neon";
import { cn } from "@/lib/utils";

const tabs = ["Live", "Scorecard", "Squads"] as const;
type Tab = (typeof tabs)[number];

function eventPayload(event: ScoringEvent): Record<string, unknown> {
  if (!event.payload) return {};
  try {
    return JSON.parse(event.payload) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function commentaryBadge(payload: Record<string, unknown>) {
  if (payload.wicket === true || payload.wicket === 1) {
    return { text: "W", tone: "bg-red-50 text-red-700 ring-red-200" };
  }
  const extra = payload.extraType;
  if (extra === "wide" || extra === "no_ball" || extra === "bye" || extra === "leg_bye") {
    const label = extra === "wide" ? "WD" : extra === "no_ball" ? "NB" : extra === "bye" ? "B" : "LB";
    return { text: label, tone: "bg-amber-50 text-amber-700 ring-amber-200" };
  }
  const runs = Number(payload.batRuns ?? payload.runs ?? 0);
  if (runs === 4) return { text: "4", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  if (runs === 6) return { text: "6", tone: "bg-flame-50 text-flame-700 ring-flame-200" };
  return { text: runs === 0 ? "•" : String(runs), tone: "bg-navy-50 text-navy-700 ring-navy-100" };
}

export function MatchCentrePage() {
  const { matchId = "" } = useParams();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("Live");
  const [selectedPeriodId, setSelectedPeriodId] = useState("");

  const load = useCallback(async () => {
    try {
      const [nextMatch, nextPlayers] = await Promise.all([api.match(matchId), api.players()]);
      setMatch(nextMatch);
      setPlayers(nextPlayers);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load the match.");
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  useEffect(() => {
    if (match?.status !== "live") return;
    const timer = window.setInterval(() => void load(), 15000);
    return () => window.clearInterval(timer);
  }, [load, match?.status]);

  useMatchRealtime(matchId, () => void load(), Boolean(matchId));
  useNeonMatchRealtime(matchId, () => void load(), Boolean(matchId));

  const periods = match?.periods ?? [];
  const currentPeriod = periods.find((period) => period.status === "live") ?? periods[periods.length - 1] ?? null;
  const firstPeriod = periods.find((period) => period.periodNumber === 1) ?? null;
  const target = currentPeriod?.periodNumber === 2 && firstPeriod ? firstPeriod.runs + 1 : null;
  const playerMap = useMemo(() => new Map(players.map((player) => [player.id, player])), [players]);
  const events = match?.events ?? [];

  const activePeriod =
    periods.find((period) => period.id === selectedPeriodId) ??
    currentPeriod ??
    periods[0] ??
    null;
  const scorecards = match?.scorecards ?? [];
  const periodCards = scorecards.filter((card) => card.periodId === activePeriod?.id);
  const legacyCards = periodCards.length === 0 ? scorecards.filter((card) => !card.periodId) : [];
  const visibleCards = periodCards.length > 0 ? periodCards : legacyCards;
  const battingCards = visibleCards.filter((card) => card.teamId === activePeriod?.battingTeamId);
  const bowlingCards = visibleCards.filter((card) => card.teamId === activePeriod?.bowlingTeamId);
  const homePlayers = players.filter((player) => player.teamId === match?.homeTeamId);
  const awayPlayers = players.filter((player) => player.teamId === match?.awayTeamId);

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist">
        <div className="flex items-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
          Loading match centre…
        </div>
      </div>
    );
  }

  if (error || !match) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist p-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <AlertCircle className="mx-auto h-6 w-6" />
          <p className="mt-3 font-semibold">Match not found</p>
          <p className="mt-1">{error ?? "This match may have been removed."}</p>
          <Link to="/live" className={buttonStyles({ size: "sm", className: "mt-4" })}>Back to live centre</Link>
        </div>
      </div>
    );
  }

  const title = match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`;
  const statusTone =
    match.status === "live"
      ? "bg-red-500/15 text-red-300 ring-red-500/25"
      : match.status === "completed"
        ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25"
        : "bg-white/10 text-white/70 ring-white/15";
  const tossTeamName =
    match.tossWinnerTeamId === match.homeTeamId
      ? match.homeTeamName
      : match.tossWinnerTeamId === match.awayTeamId
        ? match.awayTeamName
        : null;
  const tossText = tossTeamName
    ? `${tossTeamName} won the toss and chose to ${match.tossDecision === "bowl" ? "bowl" : "bat"}`
    : "Toss pending";
  const youtubeUrl = safeYoutubeUrl(match.youtubeLiveUrl);
  const resultText =
    match.resultText ??
    (match.winnerTeamId
      ? `${match.winnerTeamId === match.homeTeamId ? match.homeTeamName : match.awayTeamName} won`
      : match.status === "completed"
        ? "No result"
        : "In progress");

  return (
    <>
      <PageHero
        eyebrow={match.format}
        title={title}
        description={`${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"} · ${match.venueName ?? match.location ?? "Venue TBA"} · ${formatDateTime(match.scheduledAt)}`}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Live Scores", to: "/live" }, { label: "Match Centre" }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider ring-1", statusTone)}>
            {match.status === "live" ? <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> : null}
            {titleCase(match.status)}
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75">
            {match.format}
          </span>
          {youtubeUrl ? (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-red-500"
            >
              <Youtube className="h-4 w-4" />
              Watch on YouTube
            </a>
          ) : null}
          {currentPeriod ? (
            <span className="font-display text-2xl font-bold text-white">
              {currentPeriod.runs}/{currentPeriod.wickets} <span className="text-base font-medium text-white/50">({currentPeriod.overs} ov)</span>
            </span>
          ) : null}
        </div>
      </PageHero>

      <section className="bg-mist py-12 lg:py-16">
        <Container className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-5">
            <div className="overflow-hidden rounded-[20px] bg-navy-950 p-5 text-white ring-1 ring-aqua/20 sm:p-6">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="flex flex-col items-center gap-2">
                  <TeamCrest name={match.homeTeamName ?? "Team A"} short={match.homeTeamShort ?? "HOM"} tone="gold" className="h-16 w-14" />
                  <p className="text-center font-display text-lg font-bold">{match.homeTeamName ?? "Team A"}</p>
                  {periods.find((period) => period.battingTeamId === match.homeTeamId) ? (
                    <p className="text-xs text-white/50">
                      {periods.find((period) => period.battingTeamId === match.homeTeamId)?.runs}/
                      {periods.find((period) => period.battingTeamId === match.homeTeamId)?.wickets}
                    </p>
                  ) : null}
                </div>
                <div className="text-center">
                  <p className="font-display text-5xl font-extrabold leading-none">
                    {currentPeriod ? `${currentPeriod.runs}/${currentPeriod.wickets}` : "—"}
                  </p>
                  <p className="mt-1 text-sm text-white/55">{currentPeriod ? `${currentPeriod.overs} Overs` : "Not started"}</p>
                  {target ? <p className="mt-1 text-xs text-flame-300">Target {target}</p> : null}
                </div>
                <div className="flex flex-col items-center gap-2">
                  <TeamCrest name={match.awayTeamName ?? "Team B"} short={match.awayTeamShort ?? "AWY"} tone="navy" className="h-16 w-14" />
                  <p className="text-center font-display text-lg font-bold">{match.awayTeamName ?? "Team B"}</p>
                  {periods.find((period) => period.battingTeamId === match.awayTeamId) ? (
                    <p className="text-xs text-white/50">{periods.find((period) => period.battingTeamId === match.awayTeamId)?.runs}/{periods.find((period) => period.battingTeamId === match.awayTeamId)?.wickets}</p>
                  ) : null}
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-xl bg-white/[0.035] py-3 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/45">Innings</p>
                  <p className="mt-1 font-display text-lg font-bold">{currentPeriod?.periodNumber ?? "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/45">Target</p>
                  <p className="mt-1 font-display text-lg font-bold">{target ?? "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/45">Result</p>
                  <p className="mt-1 line-clamp-2 text-xs text-white/75">{resultText}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white ring-1 ring-navy-950/5">
              <div className="flex gap-1 border-b border-navy-100 p-2">
                {tabs.map((item) => (
                  <button key={item} type="button" onClick={() => setTab(item)} className={cn("flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition", tab === item ? "bg-navy-900 text-white" : "text-navy-600 hover:bg-navy-50")}>
                    {item}
                  </button>
                ))}
              </div>

              <div className="p-5 sm:p-6">
                {tab === "Live" ? (
                  <div>
                    <h3 className="font-display text-xl font-bold text-navy-900">Recent balls</h3>
                    {events.length === 0 ? (
                      <p className="mt-2 text-sm text-slate-500">No ball-by-ball data yet.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {events.slice(0, 12).map((event) => {
                          const payload = eventPayload(event);
                          const badge = commentaryBadge(payload);
                          return (
                            <div key={event.id} className="flex items-center gap-3 rounded-xl bg-navy-50 px-3.5 py-2.5">
                              <span className="w-10 shrink-0 text-xs font-semibold text-slate-500">
                                {typeof payload.over === "string" ? payload.over : "—"}
                              </span>
                              <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-bold ring-1", badge.tone)}>
                                {badge.text}
                              </span>
                              <span className="flex-1 text-sm text-slate-700">
                                {typeof payload.commentary === "string" ? payload.commentary : event.eventType}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}

                {tab === "Scorecard" ? (
                  <div className="space-y-6">
                    {periods.length > 1 ? (
                      <div className="flex flex-wrap gap-2 border-b border-navy-100 pb-3">
                        {periods.map((period) => {
                          const teamName = period.battingTeamId === match.homeTeamId ? match.homeTeamName : match.awayTeamName;
                          return (
                            <button
                              key={period.id}
                              type="button"
                              onClick={() => setSelectedPeriodId(period.id)}
                              className={cn(
                                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                                activePeriod?.id === period.id
                                  ? "bg-navy-900 text-white"
                                  : "bg-navy-50 text-navy-600 hover:bg-navy-100",
                              )}
                            >
                              {`${period.periodNumber}${period.periodNumber === 1 ? "st" : "nd"} innings`} · {teamName ?? "Team"}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-navy-900">
                        {activePeriod ? `${activePeriod.periodNumber}${activePeriod.periodNumber === 1 ? "st" : "nd"} innings` : "Scorecard"}
                      </h3>
                      {activePeriod ? (
                        <p className="font-display text-lg font-bold text-navy-900">
                          {activePeriod.runs}/{activePeriod.wickets} <span className="text-sm font-medium text-slate-500">({activePeriod.overs} ov)</span>
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Batting</h4>
                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full text-left text-sm sm:min-w-[520px]">
                          <thead><tr className="text-[11px] uppercase tracking-wider text-slate-400"><th className="pb-2 font-semibold">Batter</th><th className="pb-2 text-right font-semibold">R</th><th className="pb-2 text-right font-semibold">B</th><th className="hidden pb-2 text-right font-semibold sm:table-cell">4s</th><th className="hidden pb-2 text-right font-semibold sm:table-cell">6s</th></tr></thead>
                          <tbody>
                            {battingCards.length === 0 ? <tr><td colSpan={5} className="py-4 text-sm text-slate-500">Scorecard will appear once scoring starts.</td></tr> : battingCards.map((card) => (
                              <tr key={card.id} className="border-t border-navy-50">
                                <td className="py-2.5 font-semibold text-navy-900">
                                  {playerMap.get(card.playerId)?.name ?? "Player"}
                                  {card.isOut ? <span className="ml-1 text-xs font-medium text-red-500">out</span> : null}
                                </td>
                                <td className="py-2.5 text-right font-bold text-navy-900">{card.battingRuns}</td>
                                <td className="py-2.5 text-right text-slate-600">{card.ballsFaced}</td>
                                <td className="hidden py-2.5 text-right text-slate-600 sm:table-cell">{card.fours}</td>
                                <td className="hidden py-2.5 text-right text-slate-600 sm:table-cell">{card.sixes}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Bowling</h4>
                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full text-left text-sm sm:min-w-[520px]">
                          <thead><tr className="text-[11px] uppercase tracking-wider text-slate-400"><th className="pb-2 font-semibold">Bowler</th><th className="pb-2 text-right font-semibold">O</th><th className="pb-2 text-right font-semibold">R</th><th className="pb-2 text-right font-semibold">W</th></tr></thead>
                          <tbody>
                            {bowlingCards.length === 0 ? <tr><td colSpan={4} className="py-4 text-sm text-slate-500">Scorecard will appear once scoring starts.</td></tr> : bowlingCards.map((card) => (
                              <tr key={card.id} className="border-t border-navy-50">
                                <td className="py-2.5 font-semibold text-navy-900">{playerMap.get(card.playerId)?.name ?? "Player"}</td>
                                <td className="py-2.5 text-right text-slate-600">{card.bowlingOvers ?? "0.0"}</td>
                                <td className="py-2.5 text-right text-slate-600">{card.runsConceded}</td>
                                <td className="py-2.5 text-right font-bold text-navy-900">{card.wickets}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : null}

                {tab === "Squads" ? (
                  <div className="grid gap-6 sm:grid-cols-2">
                    {[[match.homeTeamName, homePlayers], [match.awayTeamName, awayPlayers]].map(([name, squad]) => (
                      <div key={String(name)}>
                        <h3 className="font-display text-xl font-bold text-navy-900">{String(name ?? "Team")}</h3>
                        <ul className="mt-3 space-y-1.5">
                          {(squad as Player[]).map((player) => (
                            <li key={player.id} className="flex items-center gap-2 rounded-lg bg-navy-50 px-3 py-2 text-sm text-slate-700"><span className="h-1.5 w-1.5 rounded-full bg-flame-500" />{player.name}</li>
                          ))}
                          {(squad as Player[]).length === 0 ? <li className="text-sm text-slate-500">Squad not announced.</li> : null}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <h3 className="font-display text-xl font-bold text-navy-900">Match info</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" /><span className="text-slate-600">{match.venueName ?? match.location ?? "Venue TBA"}</span></li>
                <li className="flex items-start gap-3"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" /><span className="text-slate-600">{formatDateTime(match.scheduledAt)}</span></li>
                <li className="flex items-start gap-3"><Target className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" /><span className="text-slate-600">{tossText}</span></li>
                {youtubeUrl ? (
                  <li className="flex items-start gap-3">
                    <Youtube className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-red-600 transition hover:text-red-700">
                      Watch live stream on YouTube
                    </a>
                  </li>
                ) : null}
                <li className="flex items-start gap-3"><Trophy className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" /><span className="text-slate-600">{match.format}</span></li>
              </ul>
            </div>
            <div className="rounded-2xl bg-navy-900 p-5 text-white sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-flame-300">Live updates</p>
              <p className="mt-3 font-display text-3xl font-bold leading-tight">{match.status === "live" ? "Scoring in progress" : match.status === "completed" ? "Match complete" : "Match scheduled"}</p>
              <p className="mt-2 text-sm text-white/60">This page refreshes automatically while the match is live.</p>
              <Link to="/live" className={buttonStyles({ variant: "white", size: "md", className: "mt-5 w-full justify-center" })}>Back to live centre</Link>
            </div>
            <Link to="/live" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 transition hover:text-flame-600"><ArrowLeft className="h-4 w-4" />All live matches</Link>
          </aside>
        </Container>
      </section>
    </>
  );
}
