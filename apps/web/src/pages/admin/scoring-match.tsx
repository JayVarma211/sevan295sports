import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowLeft, Flag, Loader2, Play, RotateCcw, Target } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { AdminPageHeader, adminCardClass, adminFieldClass, adminLabelClass } from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type ScoringBallInput, type ScoringEvent, type ScoringState } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { useMatchRealtime } from "@/lib/realtime";
import { cn } from "@/lib/utils";

const ballValues = [0, 1, 2, 3, 4, 6] as const;
const wicketTypes = ["bowled", "caught", "lbw", "run_out", "stumped", "hit_wicket"] as const;

function eventPayload(event: ScoringEvent): Record<string, unknown> {
  if (!event.payload) return {};
  try {
    return JSON.parse(event.payload) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function AdminScoringMatchPage() {
  const { matchId = "" } = useParams();
  const { token } = useAuth();
  const [state, setState] = useState<ScoringState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tossWinnerTeamId, setTossWinnerTeamId] = useState("");
  const [tossDecision, setTossDecision] = useState<"bat" | "bowl">("bat");
  const [batterId, setBatterId] = useState("");
  const [bowlerId, setBowlerId] = useState("");
  const [wicketOpen, setWicketOpen] = useState(false);
  const [wicketType, setWicketType] = useState<(typeof wicketTypes)[number]>("bowled");
  const [resultText, setResultText] = useState("");
  const [winnerTeamId, setWinnerTeamId] = useState("");

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const next = await api.scoringMatch(token, matchId);
      setState(next);
      if (!tossWinnerTeamId) setTossWinnerTeamId(next.match.homeTeamId ?? next.match.awayTeamId ?? "");
      if (!winnerTeamId) setWinnerTeamId(next.match.homeTeamId ?? "");
      const live = next.periods.find((period) => period.status === "live");
      if (live) {
        setBatterId((current) => current || "");
        setBowlerId((current) => current || "");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load the match.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId, token]);

  useEffect(() => {
    if (!token || !matchId || saving || state?.match.status !== "live") return;
    const timer = window.setInterval(async () => {
      try {
        const next = await api.scoringMatch(token, matchId);
        setState(next);
      } catch {
        // Keep the current scorecard visible if a refresh fails.
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [token, matchId, saving, state?.match.status]);

  useMatchRealtime(
    matchId,
    () => {
      if (!token) return;
      api
        .scoringMatch(token, matchId)
        .then((next) => setState(next))
        .catch(() => undefined);
    },
    Boolean(matchId && token),
  );
  const livePeriod = state?.periods.find((period) => period.status === "live") ?? null;
  const currentPeriod = livePeriod ?? (state?.periods.length ? state.periods[state.periods.length - 1] : null);
  const battingTeamId = currentPeriod?.battingTeamId ?? null;
  const bowlingTeamId = currentPeriod?.bowlingTeamId ?? null;
  const liveBattingTeamId = livePeriod?.battingTeamId ?? null;
  const liveBowlingTeamId = livePeriod?.bowlingTeamId ?? null;
  const battingPlayers = useMemo(
    () => (state?.players ?? []).filter((player) => player.teamId === liveBattingTeamId),
    [liveBattingTeamId, state?.players],
  );
  const bowlingPlayers = useMemo(
    () => (state?.players ?? []).filter((player) => player.teamId === liveBowlingTeamId),
    [liveBowlingTeamId, state?.players],
  );
  const playerName = (id: string | null | undefined) => state?.players.find((player) => player.id === id)?.name ?? "Player";
  const cards = state?.scorecards ?? [];
  const currentCards = cards.filter((card) => card.teamId === battingTeamId);
  const bowlingCards = cards.filter((card) => card.teamId === bowlingTeamId);
  const firstInnings = state?.periods.find((period) => period.periodNumber === 1);
  const target = currentPeriod?.periodNumber === 2 && firstInnings ? firstInnings.runs + 1 : null;

  const runAction = async (input: Omit<ScoringBallInput, "batterId" | "bowlerId">) => {
    if (!token || !state) return;
    if (!batterId || !bowlerId) {
      setError("Select striker and bowler before recording a ball.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const next = await api.recordBall(token, state.match.id, { ...input, batterId, bowlerId });
      setState(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to record the ball.");
    } finally {
      setSaving(false);
    }
  };

  const startMatch = async () => {
    if (!token || !state || !tossWinnerTeamId) return;
    setSaving(true);
    setError(null);
    try {
      const next = await api.startScoring(token, state.match.id, { tossWinnerTeamId, tossDecision });
      setState(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to start scoring.");
    } finally {
      setSaving(false);
    }
  };

  const endInnings = async () => {
    if (!token || !state || !window.confirm("End this innings and start the next one?")) return;
    setSaving(true);
    setError(null);
    try {
      const next = await api.endInnings(token, state.match.id);
      setState(next);
      setBatterId("");
      setBowlerId("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to end the innings.");
    } finally {
      setSaving(false);
    }
  };

  const undo = async () => {
    if (!token || !state) return;
    setSaving(true);
    setError(null);
    try {
      const next = await api.undoBall(token, state.match.id);
      setState(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to undo the last ball.");
    } finally {
      setSaving(false);
    }
  };

  const complete = async () => {
    if (!token || !state) return;
    setSaving(true);
    setError(null);
    try {
      const next = await api.completeMatch(token, state.match.id, {
        winnerTeamId: winnerTeamId || null,
        resultText: resultText.trim() || undefined,
      });
      setState(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to complete the match.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
        Loading scorer console…
      </div>
    );
  }

  if (error && !state) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <AlertCircle className="h-5 w-5" />
        <p className="mt-2 font-semibold">Could not open match</p>
        <p className="mt-1">{error}</p>
        <Link to="/admin/scoring" className={buttonStyles({ size: "sm", className: "mt-4" })}>Back to scoring</Link>
      </div>
    );
  }

  if (!state) return null;
  const match = state.match;
  const resultWinner = match.status === "completed" ? match.resultText : null;

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title={match.title?.trim() || `${match.homeTeamName ?? "Team A"} vs ${match.awayTeamName ?? "Team B"}`}
        description={`${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"} · ${match.format} · ${formatDateTime(match.scheduledAt)}`}
        actions={
          <Link to="/admin/scoring" className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
            <ArrowLeft className="h-4 w-4" />
            All matches
          </Link>
        }
      />

      {error ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.25fr_0.75fr] xl:items-start">
        <div className="space-y-5">
          <div className={cn("overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1e44] to-[#071228] p-5 text-white ring-1 ring-white/10", adminCardClass)}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-flame-300">
                <span className={cn("h-2 w-2 rounded-full", match.status === "live" ? "animate-pulse bg-red-500" : "bg-white/30")} />
                {titleCase(match.status)}
              </span>
              <span className="text-xs text-white/50">{match.venueName ?? match.location ?? "Venue TBA"}</span>
            </div>
            <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
              <div>
                <p className="font-display text-xl font-bold">{match.homeTeamName ?? "Team A"}</p>
              </div>
              <div>
                <p className="font-display text-5xl font-extrabold leading-none">
                  {currentPeriod ? `${currentPeriod.runs}/${currentPeriod.wickets}` : "—"}
                </p>
                <p className="mt-1 text-sm text-white/55">
                  {currentPeriod ? `${currentPeriod.overs} overs` : "Not started"}
                  {target ? ` · Target ${target}` : ""}
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold">{match.awayTeamName ?? "Team B"}</p>
              </div>
            </div>
          </div>

          {state.periods.length === 0 ? (
            <section className={cn("rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6", adminCardClass)}>
              <h2 className="font-display text-2xl font-bold text-navy-900">Set up the match</h2>
              <p className="mt-1 text-sm text-slate-500">Choose the toss winner and decision to open the first innings.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="scorer-toss" className={adminLabelClass}>Toss winner</label>
                  <select id="scorer-toss" value={tossWinnerTeamId} onChange={(event) => setTossWinnerTeamId(event.target.value)} className={adminFieldClass}>
                    <option value={match.homeTeamId ?? ""}>{match.homeTeamName ?? "Team A"}</option>
                    <option value={match.awayTeamId ?? ""}>{match.awayTeamName ?? "Team B"}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="scorer-decision" className={adminLabelClass}>Toss decision</label>
                  <select id="scorer-decision" value={tossDecision} onChange={(event) => setTossDecision(event.target.value as "bat" | "bowl")} className={adminFieldClass}>
                    <option value="bat">Bat first</option>
                    <option value="bowl">Bowl first</option>
                  </select>
                </div>
              </div>
              <button type="button" onClick={() => void startMatch()} disabled={saving || !tossWinnerTeamId} className={buttonStyles({ size: "md", className: "mt-4" })}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                Start match
              </button>
            </section>
          ) : null}

          {livePeriod && match.status !== "completed" ? (
            <section className={cn("rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6", adminCardClass)}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-navy-900">Score a ball</h2>
                <span className="text-xs font-semibold text-slate-500">Innings {livePeriod.periodNumber} · {livePeriod.overs} ov</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="scorer-batter" className={adminLabelClass}>Striker</label>
                  <select id="scorer-batter" value={batterId} onChange={(event) => setBatterId(event.target.value)} className={adminFieldClass}>
                    <option value="">Select striker</option>
                    {battingPlayers.map((player) => <option key={player.id} value={player.id}>{player.name} · {titleCase(player.role)}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="scorer-bowler" className={adminLabelClass}>Bowler</label>
                  <select id="scorer-bowler" value={bowlerId} onChange={(event) => setBowlerId(event.target.value)} className={adminFieldClass}>
                    <option value="">Select bowler</option>
                    {bowlingPlayers.map((player) => <option key={player.id} value={player.id}>{player.name} · {titleCase(player.role)}</option>)}
                  </select>
                </div>
              </div>
              {battingPlayers.length === 0 || bowlingPlayers.length === 0 ? (
                <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  No squad players found for one of the teams. Add players to both teams from Players first.
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                {ballValues.map((runs) => (
                  <button key={runs} type="button" disabled={saving} onClick={() => void runAction({ runs, batRuns: runs })} className="h-12 min-w-12 rounded-xl border border-navy-200 bg-white px-3 font-display text-xl font-bold text-navy-900 transition hover:border-flame-300 hover:bg-flame-50 disabled:opacity-50">
                    {runs}
                  </button>
                ))}
                <button type="button" disabled={saving} onClick={() => void runAction({ runs: 1, batRuns: 0, extraType: "wide", extraRuns: 1 })} className="h-12 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-700 disabled:opacity-50">WD</button>
                <button type="button" disabled={saving} onClick={() => void runAction({ runs: 1, batRuns: 0, extraType: "no_ball", extraRuns: 1 })} className="h-12 rounded-xl border border-violet-200 bg-violet-50 px-3 text-xs font-bold text-violet-700 disabled:opacity-50">NB</button>
                <button type="button" disabled={saving} onClick={() => void runAction({ runs: 1, batRuns: 0, extraType: "bye", extraRuns: 1 })} className="h-12 rounded-xl border border-amber-200 bg-amber-50 px-3 text-xs font-bold text-amber-700 disabled:opacity-50">B</button>
                <button type="button" disabled={saving} onClick={() => void runAction({ runs: 1, batRuns: 0, extraType: "leg_bye", extraRuns: 1 })} className="h-12 rounded-xl border border-amber-200 bg-amber-50 px-3 text-xs font-bold text-amber-700 disabled:opacity-50">LB</button>
                <button type="button" disabled={saving} onClick={() => setWicketOpen(true)} className="h-12 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 disabled:opacity-50">WICKET</button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-navy-100 pt-4">
                <button type="button" onClick={() => void undo()} disabled={saving} className={buttonStyles({ variant: "ghost", size: "sm", className: "border border-navy-200 bg-white text-navy-700 hover:bg-navy-50" })}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Undo last ball
                </button>
                <button type="button" onClick={() => void endInnings()} disabled={saving} className={buttonStyles({ variant: "ghost", size: "sm", className: "border border-navy-200 bg-white text-navy-700 hover:bg-navy-50" })}>
                  End innings
                </button>
                <span className="ml-auto text-xs text-slate-400">Legal balls: {livePeriod.overs}</span>
              </div>
            </section>
          ) : null}

          {state.periods.length > 0 && !livePeriod && match.status !== "completed" ? (
            <section className={cn("rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6", adminCardClass)}>
              <h2 className="font-display text-2xl font-bold text-navy-900">Complete the match</h2>
              <p className="mt-1 text-sm text-slate-500">Both innings are complete. Add the result for the public scorecard.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="scorer-winner" className={adminLabelClass}>Winner</label>
                  <select id="scorer-winner" value={winnerTeamId} onChange={(event) => setWinnerTeamId(event.target.value)} className={adminFieldClass}>
                    <option value={match.homeTeamId ?? ""}>{match.homeTeamName ?? "Team A"}</option>
                    <option value={match.awayTeamId ?? ""}>{match.awayTeamName ?? "Team B"}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="scorer-result" className={adminLabelClass}>Result text</label>
                  <input id="scorer-result" value={resultText} onChange={(event) => setResultText(event.target.value)} placeholder="e.g. Team A won by 6 wickets" className={adminFieldClass} />
                </div>
              </div>
              <button type="button" onClick={() => void complete()} disabled={saving} className={buttonStyles({ size: "md", className: "mt-4" })}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
                Complete match
              </button>
            </section>
          ) : null}

          {match.status === "completed" ? (
            <section className={cn("rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200", adminCardClass)}>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Match completed</p>
              <p className="mt-2 font-display text-2xl font-bold text-navy-900">{resultWinner || "Result published"}</p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <section className={cn("rounded-2xl bg-white p-5 ring-1 ring-navy-950/5", adminCardClass)}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-navy-900">Scorecard</h2>
              <Target className="h-4 w-4 text-flame-500" />
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] uppercase tracking-wider text-slate-400">
                  <tr><th className="pb-2">Batter</th><th className="pb-2 text-right">R</th><th className="pb-2 text-right">B</th><th className="pb-2 text-right">4s/6s</th></tr>
                </thead>
                <tbody>
                  {currentCards.map((card) => (
                    <tr key={card.id} className="border-t border-navy-50">
                      <td className="py-2 font-semibold text-navy-900">{playerName(card.playerId)}</td>
                      <td className="py-2 text-right font-bold text-navy-900">{card.battingRuns}</td>
                      <td className="py-2 text-right text-slate-500">{card.ballsFaced}</td>
                      <td className="py-2 text-right text-slate-500">{card.fours}/{card.sixes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 overflow-x-auto border-t border-navy-100 pt-3">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] uppercase tracking-wider text-slate-400">
                  <tr><th className="pb-2">Bowler</th><th className="pb-2 text-right">O</th><th className="pb-2 text-right">R</th><th className="pb-2 text-right">W</th></tr>
                </thead>
                <tbody>
                  {bowlingCards.map((card) => (
                    <tr key={card.id} className="border-t border-navy-50">
                      <td className="py-2 font-semibold text-navy-900">{playerName(card.playerId)}</td>
                      <td className="py-2 text-right text-slate-500">{card.bowlingOvers ?? "0.0"}</td>
                      <td className="py-2 text-right text-slate-500">{card.runsConceded}</td>
                      <td className="py-2 text-right font-bold text-navy-900">{card.wickets}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={cn("rounded-2xl bg-white p-5 ring-1 ring-navy-950/5", adminCardClass)}>
            <h2 className="font-display text-xl font-bold text-navy-900">Ball-by-ball</h2>
            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
              {state.events.length === 0 ? (
                <p className="text-xs text-slate-500">No balls recorded yet.</p>
              ) : (
                state.events.slice(0, 20).map((event) => {
                  const payload = eventPayload(event);
                  const text = typeof payload.commentary === "string" ? payload.commentary : "Ball recorded";
                  return (
                    <div key={event.id} className="flex gap-2 rounded-lg bg-[#f7f9fe] px-3 py-2 text-xs">
                      <span className="w-8 shrink-0 font-semibold text-slate-500">{typeof payload.over === "string" ? payload.over : ""}</span>
                      <span className="text-slate-700">{text}</span>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </aside>
      </div>

      {state.periods.length > 0 ? (
        <section className={cn("mt-5 rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6", adminCardClass)}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-navy-900">Full scorecard</h2>
            <span className="text-xs font-semibold text-slate-500">Updates automatically while live</span>
          </div>
          <div className="mt-5 space-y-7">
            {state.periods.map((period) => {
              const inningsBatting = cards.filter((card) => card.teamId === period.battingTeamId);
              const inningsBowling = cards.filter((card) => card.teamId === period.bowlingTeamId);
              const battingTeam = period.battingTeamId === match.homeTeamId ? match.homeTeamName : match.awayTeamName;
              return (
                <div key={period.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-100 pb-2">
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      Innings {period.periodNumber} · {battingTeam ?? "Team"}
                    </h3>
                    <p className="font-display text-lg font-bold text-navy-900">
                      {period.runs}/{period.wickets} <span className="text-sm font-medium text-slate-500">({period.overs} ov)</span>
                    </p>
                  </div>
                  <div className="mt-3 grid gap-4 lg:grid-cols-2">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] uppercase tracking-wider text-slate-400">
                          <tr><th className="pb-2">Batter</th><th className="pb-2 text-right">R</th><th className="pb-2 text-right">B</th><th className="pb-2 text-right">4s</th><th className="pb-2 text-right">6s</th></tr>
                        </thead>
                        <tbody>
                          {inningsBatting.length === 0 ? (
                            <tr><td colSpan={5} className="py-3 text-slate-500">No batting data.</td></tr>
                          ) : inningsBatting.map((card) => (
                            <tr key={card.id} className="border-t border-navy-50">
                              <td className="py-2 font-semibold text-navy-900">{playerName(card.playerId)}</td>
                              <td className="py-2 text-right font-bold text-navy-900">{card.battingRuns}</td>
                              <td className="py-2 text-right text-slate-500">{card.ballsFaced}</td>
                              <td className="py-2 text-right text-slate-500">{card.fours}</td>
                              <td className="py-2 text-right text-slate-500">{card.sixes}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] uppercase tracking-wider text-slate-400">
                          <tr><th className="pb-2">Bowler</th><th className="pb-2 text-right">O</th><th className="pb-2 text-right">R</th><th className="pb-2 text-right">W</th></tr>
                        </thead>
                        <tbody>
                          {inningsBowling.length === 0 ? (
                            <tr><td colSpan={4} className="py-3 text-slate-500">No bowling data.</td></tr>
                          ) : inningsBowling.map((card) => (
                            <tr key={card.id} className="border-t border-navy-50">
                              <td className="py-2 font-semibold text-navy-900">{playerName(card.playerId)}</td>
                              <td className="py-2 text-right text-slate-500">{card.bowlingOvers ?? "0.0"}</td>
                              <td className="py-2 text-right text-slate-500">{card.runsConceded}</td>
                              <td className="py-2 text-right font-bold text-navy-900">{card.wickets}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
      {wicketOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-navy-900">Wicket</h2>
            <p className="mt-1 text-sm text-slate-500">Select the dismissal type.</p>
            <select value={wicketType} onChange={(event) => setWicketType(event.target.value as typeof wicketType)} className={adminFieldClass.replace("h-11", "mt-4 h-11")}>
              {wicketTypes.map((type) => <option key={type} value={type}>{titleCase(type)}</option>)}
            </select>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setWicketOpen(false)} className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>Cancel</button>
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setWicketOpen(false);
                  void runAction({ runs: 0, batRuns: 0, wicket: true, wicketType });
                }}
                className={buttonStyles({ size: "md" })}
              >
                Record wicket
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
