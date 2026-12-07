import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Flag,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Target,
  Users,
  Wifi,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type ScoringBallInput, type ScoringEvent, type ScoringState } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { useMatchRealtime } from "@/lib/realtime";
import { useNeonMatchRealtime } from "@/lib/realtime-neon";
import { cn } from "@/lib/utils";

const ballValues = [0, 1, 2, 3, 4, 5, 6] as const;
const wicketTypes = ["bowled", "caught", "lbw", "run_out", "stumped", "hit_wicket"] as const;
type WicketType = (typeof wicketTypes)[number];
type ExtraType = "wide" | "no_ball" | "bye" | "leg_bye";

type BallPayload = {
  over?: string;
  commentary?: string;
  runs?: number;
  batRuns?: number;
  extraType?: string;
  wicket?: boolean;
  wicketType?: string;
  legal?: boolean;
};

function eventPayload(event: ScoringEvent): BallPayload {
  if (!event.payload) return {};
  try {
    return JSON.parse(event.payload) as BallPayload;
  } catch {
    return {};
  }
}

function extraBadge(type: string | undefined) {
  if (type === "wide") return "WD";
  if (type === "no_ball") return "NB";
  if (type === "bye") return "B";
  if (type === "leg_bye") return "LB";
  return null;
}

function ballBadge(payload: BallPayload) {
  if (payload.wicket) return { text: "W", tone: "bg-red-50 text-red-700 ring-red-200" };
  const extra = extraBadge(payload.extraType);
  if (extra) return { text: extra, tone: "bg-amber-50 text-amber-700 ring-amber-200" };
  if (payload.batRuns === 4) return { text: "4", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  if (payload.batRuns === 6) return { text: "6", tone: "bg-accent/35 text-ink ring-accent/60" };
  return {
    text: payload.runs === 0 ? "•" : String(payload.runs ?? 0),
    tone: "bg-surface text-ink ring-line",
  };
}

export function AdminScoringMatchPage() {
  const { matchId = "" } = useParams();
  const { token } = useAuth();
  const [state, setState] = useState<ScoringState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tossWinnerTeamId, setTossWinnerTeamId] = useState("");
  const [tossDecision, setTossDecision] = useState<"bat" | "bowl">("bat");
  const [strikerChoice, setStrikerChoice] = useState("");
  const [nonStrikerChoice, setNonStrikerChoice] = useState("");
  const [bowlerChoice, setBowlerChoice] = useState("");
  const [wicketOpen, setWicketOpen] = useState(false);
  const [wicketType, setWicketType] = useState<WicketType>("bowled");
  const [dismissedId, setDismissedId] = useState("");
  const [fielderId, setFielderId] = useState("");
  const [extraOpen, setExtraOpen] = useState(false);
  const [extraType, setExtraType] = useState<ExtraType>("wide");
  const [extraRuns, setExtraRuns] = useState(1);
  const [extraBatRuns, setExtraBatRuns] = useState(0);
  const [winnerTeamId, setWinnerTeamId] = useState("");
  const [resultText, setResultText] = useState("");

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const next = await api.scoringMatch(token, matchId);
      setState(next);
      if (!tossWinnerTeamId) setTossWinnerTeamId(next.match.homeTeamId ?? next.match.awayTeamId ?? "");
      if (!winnerTeamId) setWinnerTeamId(next.match.winnerTeamId ?? next.match.homeTeamId ?? "");
      setResultText(next.match.resultText ?? "");
    } catch {
      setState(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId, token]);

  const refreshFromRealtime = () => {
    if (!token) return;
    api
      .scoringMatch(token, matchId)
      .then((next) => setState(next))
      .catch(() => undefined);
  };

  useMatchRealtime(matchId, refreshFromRealtime, Boolean(matchId && token && !saving));
  useNeonMatchRealtime(matchId, refreshFromRealtime, Boolean(matchId && token && !saving));

  const livePeriod = state?.periods.find((period) => period.status === "live") ?? null;
  const currentPeriod = livePeriod ?? (state?.periods.length ? state.periods[state.periods.length - 1] : null);
  const battingTeamId = currentPeriod?.battingTeamId ?? null;
  const bowlingTeamId = currentPeriod?.bowlingTeamId ?? null;
  const target = currentPeriod?.periodNumber === 2 && state?.periods[0] ? state.periods[0].runs + 1 : null;

  const battingPlayers = useMemo(
    () => (state?.players ?? []).filter((player) => player.teamId === livePeriod?.battingTeamId),
    [livePeriod?.battingTeamId, state?.players],
  );
  const bowlingPlayers = useMemo(
    () => (state?.players ?? []).filter((player) => player.teamId === livePeriod?.bowlingTeamId),
    [livePeriod?.bowlingTeamId, state?.players],
  );
  const outIds = useMemo(
    () =>
      new Set(
        (state?.scorecards ?? [])
          .filter((card) => card.periodId === livePeriod?.id && card.isOut)
          .map((card) => card.playerId),
      ),
    [livePeriod?.id, state?.scorecards],
  );
  const availableBatters = battingPlayers.filter((player) => !outIds.has(player.id));

  const strikerId = strikerChoice || livePeriod?.strikerId || "";
  const nonStrikerId = nonStrikerChoice || livePeriod?.nonStrikerId || "";
  const bowlerId = bowlerChoice || livePeriod?.currentBowlerId || "";
  const playerName = (id: string | null | undefined) =>
    state?.players.find((player) => player.id === id)?.name ?? (id ? "Player" : "Not set");

  useEffect(() => {
    setStrikerChoice("");
    setNonStrikerChoice("");
    setBowlerChoice("");
  }, [matchId, livePeriod?.id]);

  const syncState = (next: ScoringState, message: string) => {
    setState(next);
    setStrikerChoice("");
    setNonStrikerChoice("");
    setBowlerChoice("");
    setError(null);
    setNotice(message);
  };

  const runAction = async (input: Omit<ScoringBallInput, "batterId" | "bowlerId">) => {
    if (!token || !state || !livePeriod) return;
    if (!strikerId || !bowlerId) {
      setError("Choose the striker, non-striker and bowler before recording a ball.");
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const next = await api.recordBall(token, state.match.id, { ...input, batterId: strikerId, bowlerId });
      syncState(next, "Ball recorded");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to record the ball.");
    } finally {
      setSaving(false);
    }
  };

  const setPlayers = async () => {
    if (!token || !state || !livePeriod) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const next = await api.setScoringPlayers(token, state.match.id, {
        strikerId,
        nonStrikerId,
        bowlerId,
      });
      syncState(next, "Players updated");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to set players.");
    } finally {
      setSaving(false);
    }
  };

  const startMatch = async () => {
    if (!token || !state || !tossWinnerTeamId) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const next = await api.startScoring(token, state.match.id, { tossWinnerTeamId, tossDecision });
      syncState(next, "Match started — choose the opening players");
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
    setNotice(null);
    try {
      const next = await api.endInnings(token, state.match.id);
      syncState(next, "Innings ended");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to end the innings.");
    } finally {
      setSaving(false);
    }
  };

  const undo = async () => {
    if (!token || !state || !window.confirm("Undo the last ball?")) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const next = await api.undoBall(token, state.match.id);
      syncState(next, "Last ball undone");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to undo the last ball.");
    } finally {
      setSaving(false);
    }
  };

  const complete = async () => {
    if (!token || !state || !window.confirm("Complete this match and publish the result?")) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const next = await api.completeMatch(token, state.match.id, {
        winnerTeamId: winnerTeamId || null,
        resultText: resultText.trim() || undefined,
      });
      syncState(next, "Match completed");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to complete the match.");
    } finally {
      setSaving(false);
    }
  };

  const openWicket = () => {
    setDismissedId(strikerId || availableBatters[0]?.id || "");
    setFielderId(bowlingPlayers[0]?.id || "");
    setWicketType("bowled");
    setWicketOpen(true);
  };

  const recordWicket = () => {
    if (!dismissedId) {
      setError("Choose the dismissed batter.");
      return;
    }
    setWicketOpen(false);
    void runAction({
      runs: 0,
      batRuns: 0,
      wicket: true,
      wicketType,
      dismissedBatterId: dismissedId,
      fielderId: wicketType === "caught" || wicketType === "run_out" ? fielderId || undefined : undefined,
    });
  };

  const recordExtra = () => {
    setExtraOpen(false);
    const batRuns = extraType === "wide" || extraType === "no_ball" ? extraBatRuns : 0;
    void runAction({
      runs: extraRuns + batRuns,
      batRuns,
      extraType,
      extraRuns,
    });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (wicketOpen || extraOpen || saving || !livePeriod) return;
      const element = event.target as HTMLElement | null;
      if (element && ["INPUT", "SELECT", "TEXTAREA"].includes(element.tagName)) return;
      if (/^[0-6]$/.test(event.key)) {
        const runs = Number(event.key);
        void runAction({ runs, batRuns: runs });
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "w") openWicket();
      if (key === "d") void runAction({ runs: 1, batRuns: 0, extraType: "wide", extraRuns: 1 });
      if (key === "n") void runAction({ runs: 1, batRuns: 0, extraType: "no_ball", extraRuns: 1 });
      if (key === "b") void runAction({ runs: 1, batRuns: 0, extraType: "bye", extraRuns: 1 });
      if (key === "l") void runAction({ runs: 1, batRuns: 0, extraType: "leg_bye", extraRuns: 1 });
      if (key === "u") void undo();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wicketOpen, extraOpen, saving, livePeriod, strikerId, bowlerId, state, strikerChoice, nonStrikerChoice, bowlerChoice]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-ink-soft">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
        Loading scorer console…
      </div>
    );
  }

  if (!state) {
    return (
      <div className={cn("mx-auto max-w-lg p-8 text-center", adminCardClass)}>
        <p className="font-display text-2xl font-bold text-ink">Match unavailable</p>
        <p className="mt-2 text-sm text-ink-soft">This match could not be opened right now.</p>
        <Link to="/admin/scoring" className={buttonStyles({ size: "sm", className: "mt-4" })}>
          Back to scoring
        </Link>
      </div>
    );
  }

  const match = state.match;
  const ready = Boolean(livePeriod && strikerId && bowlerId && !saving && match.status !== "completed");
  const thisOver = (state.events ?? [])
    .filter((event) => event.periodId === livePeriod?.id && event.eventType === "ball")
    .slice(0, 6)
    .reverse();
  const scorecardRows = (state.scorecards ?? []).filter((card) => card.periodId === livePeriod?.id);

  return (
    <div className="mx-auto w-full max-w-[1500px] pb-24">
      <AdminPageHeader
        eyebrow="Live Scoring"
        title={match.title?.trim() || `${match.homeTeamName ?? "Team A"} vs ${match.awayTeamName ?? "Team B"}`}
        description={`${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"} · ${match.format} · ${formatDateTime(match.scheduledAt)}`}
        actions={
          <Link to="/admin/scoring" className={buttonStyles({ variant: "outline", size: "md" })}>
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
      {notice ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {notice}
        </div>
      ) : null}

      <section className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-ink p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
            {titleCase(match.status)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-white/60">
            <Wifi className="h-3.5 w-3.5 text-accent" />
            Live sync active
          </span>
        </div>
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
          <div>
            <p className="font-display text-lg font-bold tracking-[-0.02em] sm:text-xl">
              {match.homeTeamName ?? "Team A"}
            </p>
            <p className="mt-1 text-xs font-medium text-white/55 tabular-nums">
              {state.periods.find((period) => period.battingTeamId === match.homeTeamId)?.runs ?? "—"}/
              {state.periods.find((period) => period.battingTeamId === match.homeTeamId)?.wickets ?? "—"}
            </p>
          </div>
          <div>
            <p className="font-display text-5xl font-extrabold leading-none tracking-[-0.04em] text-accent tabular-nums sm:text-6xl">
              {currentPeriod ? `${currentPeriod.runs}/${currentPeriod.wickets}` : "—"}
            </p>
            <p className="mt-2 text-xs font-medium text-white/65 tabular-nums">
              {currentPeriod ? `${currentPeriod.overs} ov / ${state.oversPerMatch}` : "Not started"}
              {target ? ` · Target ${target}` : ""}
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-[-0.02em] sm:text-xl">
              {match.awayTeamName ?? "Team B"}
            </p>
            <p className="mt-1 text-xs font-medium text-white/55 tabular-nums">
              {state.periods.find((period) => period.battingTeamId === match.awayTeamId)?.runs ?? "—"}/
              {state.periods.find((period) => period.battingTeamId === match.awayTeamId)?.wickets ?? "—"}
            </p>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr] xl:items-start">
        <div className="space-y-5">
          {state.periods.length === 0 ? (
            <section className={cn("p-5 sm:p-6", adminCardClass)}>
              <h2 className="font-display text-2xl font-bold text-ink">Set up the match</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Choose the toss winner and decision to open the first innings.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="scorer-toss" className={adminLabelClass}>
                    Toss winner
                  </label>
                  <select
                    id="scorer-toss"
                    value={tossWinnerTeamId}
                    onChange={(event) => setTossWinnerTeamId(event.target.value)}
                    className={adminFieldClass}
                  >
                    <option value={match.homeTeamId ?? ""}>{match.homeTeamName ?? "Team A"}</option>
                    <option value={match.awayTeamId ?? ""}>{match.awayTeamName ?? "Team B"}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="scorer-decision" className={adminLabelClass}>
                    Toss decision
                  </label>
                  <select
                    id="scorer-decision"
                    value={tossDecision}
                    onChange={(event) => setTossDecision(event.target.value as "bat" | "bowl")}
                    className={adminFieldClass}
                  >
                    <option value="bat">Bat first</option>
                    <option value="bowl">Bowl first</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void startMatch()}
                disabled={saving || !tossWinnerTeamId}
                className={buttonStyles({ size: "md", className: "mt-4" })}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                Start match
              </button>
            </section>
          ) : null}

          {livePeriod && match.status !== "completed" ? (
            <section className={cn("p-5 sm:p-6", adminCardClass)}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-ink">Score a ball</h2>
                <span className="text-xs font-semibold text-ink-soft tabular-nums">
                  Innings {livePeriod.periodNumber} · {livePeriod.overs} ov
                </span>
              </div>

              <div className="mt-4 grid gap-3 rounded-xl border border-line bg-surface p-3.5 sm:grid-cols-3">
                <div>
                  <label htmlFor="scorer-striker" className={adminLabelClass}>
                    Striker
                  </label>
                  <select
                    id="scorer-striker"
                    value={strikerId}
                    onChange={(event) => setStrikerChoice(event.target.value)}
                    className={adminFieldClass}
                    disabled={!availableBatters.length}
                  >
                    <option value="">Select striker</option>
                    {availableBatters.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="scorer-nonstriker" className={adminLabelClass}>
                    Non-striker
                  </label>
                  <select
                    id="scorer-nonstriker"
                    value={nonStrikerId}
                    onChange={(event) => setNonStrikerChoice(event.target.value)}
                    className={adminFieldClass}
                  >
                    <option value="">Select non-striker</option>
                    {availableBatters.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="scorer-bowler" className={adminLabelClass}>
                    Bowler
                  </label>
                  <select
                    id="scorer-bowler"
                    value={bowlerId}
                    onChange={(event) => setBowlerChoice(event.target.value)}
                    className={adminFieldClass}
                  >
                    <option value="">Select bowler</option>
                    {bowlingPlayers.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.name}
                      </option>
                    ))}
                  </select>
                </div>
                {(strikerChoice || nonStrikerChoice || bowlerChoice) && (
                  <button
                    type="button"
                    onClick={() => void setPlayers()}
                    disabled={saving}
                    className={buttonStyles({ size: "sm", className: "justify-center sm:col-span-3" })}
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Users className="h-3.5 w-3.5" />}
                    Save players
                  </button>
                )}
              </div>

              {battingPlayers.length < 2 || bowlingPlayers.length < 1 ? (
                <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  Add at least two players to the batting team and one to the bowling team from Players.
                </p>
              ) : null}

              <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {ballValues.map((runs) => (
                  <button
                    key={runs}
                    type="button"
                    disabled={!ready}
                    onClick={() => void runAction({ runs, batRuns: runs })}
                    className="h-14 rounded-xl border border-line bg-white font-display text-2xl font-bold text-ink tabular-nums transition-colors hover:border-ink hover:bg-accent/25 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {runs}
                  </button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {([
                  ["wide", "WD", "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"],
                  ["no_ball", "NB", "border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100"],
                  ["bye", "B", "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"],
                  ["leg_bye", "LB", "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"],
                ] as const).map(([type, label, tone]) => (
                  <button
                    key={type}
                    type="button"
                    disabled={!ready}
                    onClick={() => {
                      setExtraType(type);
                      setExtraRuns(1);
                      setExtraBatRuns(0);
                      setExtraOpen(true);
                    }}
                    className={cn(
                      "h-12 rounded-xl border text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                      tone,
                    )}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={!ready}
                  onClick={openWicket}
                  className="h-12 rounded-xl border border-red-200 bg-red-50 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  WICKET
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => void undo()}
                  disabled={saving}
                  className={buttonStyles({ variant: "outline", size: "sm" })}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Undo
                </button>
                <button
                  type="button"
                  onClick={() => void endInnings()}
                  disabled={saving}
                  className={buttonStyles({ variant: "outline", size: "sm" })}
                >
                  End innings
                </button>
                <span className="ml-auto text-xs text-ink-soft">Keys: 0–6, W, D, N, B, L, U</span>
              </div>
            </section>
          ) : null}

          {state.periods.length > 0 && !livePeriod && match.status !== "completed" ? (
            <section className={cn("p-5 sm:p-6", adminCardClass)}>
              <h2 className="font-display text-2xl font-bold text-ink">Complete the match</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Add the result for the public scorecard. Leave winner blank for a tie/no result.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="scorer-winner" className={adminLabelClass}>
                    Winner
                  </label>
                  <select
                    id="scorer-winner"
                    value={winnerTeamId}
                    onChange={(event) => setWinnerTeamId(event.target.value)}
                    className={adminFieldClass}
                  >
                    <option value="">No winner / tie</option>
                    <option value={match.homeTeamId ?? ""}>{match.homeTeamName ?? "Team A"}</option>
                    <option value={match.awayTeamId ?? ""}>{match.awayTeamName ?? "Team B"}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="scorer-result" className={adminLabelClass}>
                    Result text
                  </label>
                  <input
                    id="scorer-result"
                    value={resultText}
                    onChange={(event) => setResultText(event.target.value)}
                    placeholder="Auto-generated if left blank"
                    className={adminFieldClass}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => void complete()}
                disabled={saving}
                className={buttonStyles({ size: "md", className: "mt-4" })}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
                Complete match
              </button>
            </section>
          ) : null}

          {match.status === "completed" ? (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Match completed</p>
              <p className="mt-2 font-display text-2xl font-bold text-ink">
                {match.resultText || "Result published"}
              </p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <section className={cn("p-5", adminCardClass)}>
            <h2 className="font-display text-xl font-bold text-ink">This over</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {thisOver.length === 0 ? (
                <p className="text-xs text-ink-soft">No balls yet.</p>
              ) : (
                thisOver.map((event) => {
                  const badge = ballBadge(eventPayload(event));
                  return (
                    <span
                      key={event.id}
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-lg text-xs font-bold ring-1 tabular-nums",
                        badge.tone,
                      )}
                      title={eventPayload(event).commentary}
                    >
                      {badge.text}
                    </span>
                  );
                })
              )}
            </div>
          </section>

          <section className={cn("p-5", adminCardClass)}>
            <h2 className="font-display text-xl font-bold text-ink">Ball by ball</h2>
            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
              {state.events.length === 0 ? (
                <p className="text-xs text-ink-soft">No balls recorded yet.</p>
              ) : (
                state.events.slice(0, 12).map((event) => {
                  const payload = eventPayload(event);
                  const badge = ballBadge(payload);
                  return (
                    <div key={event.id} className="flex items-start gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-xs">
                      <span className="w-8 shrink-0 font-semibold text-ink-soft tabular-nums">
                        {payload.over ?? ""}
                      </span>
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded text-[10px] font-bold ring-1 tabular-nums",
                          badge.tone,
                        )}
                      >
                        {badge.text}
                      </span>
                      <span className="flex-1 text-ink">{payload.commentary ?? "Ball recorded"}</span>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className={cn("p-5", adminCardClass)}>
            <h2 className="font-display text-xl font-bold text-ink">Current scorecard</h2>
            <p className="mt-1 text-xs text-ink-soft">
              {strikerId ? `${playerName(strikerId)}* · ${playerName(nonStrikerId)}` : "Striker not set"}
              {bowlerId ? ` · ${playerName(bowlerId)} bowling` : ""}
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th className="pb-2">Batter</th>
                    <th className="pb-2 text-right">R</th>
                    <th className="pb-2 text-right">B</th>
                    <th className="pb-2 text-right">4s/6s</th>
                  </tr>
                </thead>
                <tbody>
                  {scorecardRows
                    .filter((card) => card.teamId === battingTeamId)
                    .map((card) => (
                      <tr key={card.id} className="border-t border-line">
                        <td className="py-2 font-semibold text-ink">
                          {playerName(card.playerId)}
                          {card.isOut ? " ✕" : ""}
                        </td>
                        <td className="py-2 text-right font-bold text-ink tabular-nums">{card.battingRuns}</td>
                        <td className="py-2 text-right text-ink-soft tabular-nums">{card.ballsFaced}</td>
                        <td className="py-2 text-right text-ink-soft tabular-nums">
                          {card.fours}/{card.sixes}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 overflow-x-auto border-t border-line pt-3">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th className="pb-2">Bowler</th>
                    <th className="pb-2 text-right">O</th>
                    <th className="pb-2 text-right">R</th>
                    <th className="pb-2 text-right">W</th>
                  </tr>
                </thead>
                <tbody>
                  {scorecardRows
                    .filter((card) => card.teamId === bowlingTeamId)
                    .map((card) => (
                      <tr key={card.id} className="border-t border-line">
                        <td className="py-2 font-semibold text-ink">{playerName(card.playerId)}</td>
                        <td className="py-2 text-right text-ink-soft tabular-nums">
                          {card.bowlingOvers ?? "0.0"}
                        </td>
                        <td className="py-2 text-right text-ink-soft tabular-nums">{card.runsConceded}</td>
                        <td className="py-2 text-right font-bold text-ink tabular-nums">{card.wickets}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        </aside>
      </div>

      {state.periods.length > 0 ? (
        <section className={cn("mt-5 p-5 sm:p-6", adminCardClass)}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-ink">Full scorecard</h2>
            <span className="text-xs font-semibold text-ink-soft">
              Separate batting and bowling figures for every innings
            </span>
          </div>
          <div className="mt-5 space-y-7">
            {state.periods.map((period) => {
              const inningsBatting = (state.scorecards ?? []).filter(
                (card) => card.periodId === period.id && card.teamId === period.battingTeamId,
              );
              const inningsBowling = (state.scorecards ?? []).filter(
                (card) => card.periodId === period.id && card.teamId === period.bowlingTeamId,
              );
              const battingTeam =
                period.battingTeamId === match.homeTeamId ? match.homeTeamName : match.awayTeamName;
              return (
                <div key={period.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                    <h3 className="font-display text-lg font-bold text-ink">
                      Innings {period.periodNumber} · {battingTeam ?? "Team"}
                    </h3>
                    <p className="font-display text-lg font-bold text-ink tabular-nums">
                      {period.runs}/{period.wickets}{" "}
                      <span className="text-sm font-medium text-ink-soft">({period.overs} ov)</span>
                    </p>
                  </div>
                  <div className="mt-3 grid gap-4 lg:grid-cols-2">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                          <tr>
                            <th className="pb-2">Batter</th>
                            <th className="pb-2 text-right">R</th>
                            <th className="pb-2 text-right">B</th>
                            <th className="pb-2 text-right">4s</th>
                            <th className="pb-2 text-right">6s</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inningsBatting.map((card) => (
                            <tr key={card.id} className="border-t border-line">
                              <td className="py-2 font-semibold text-ink">
                                {playerName(card.playerId)}
                                {card.isOut ? " ✕" : ""}
                              </td>
                              <td className="py-2 text-right font-bold text-ink tabular-nums">
                                {card.battingRuns}
                              </td>
                              <td className="py-2 text-right text-ink-soft tabular-nums">{card.ballsFaced}</td>
                              <td className="py-2 text-right text-ink-soft tabular-nums">{card.fours}</td>
                              <td className="py-2 text-right text-ink-soft tabular-nums">{card.sixes}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                          <tr>
                            <th className="pb-2">Bowler</th>
                            <th className="pb-2 text-right">O</th>
                            <th className="pb-2 text-right">R</th>
                            <th className="pb-2 text-right">W</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inningsBowling.map((card) => (
                            <tr key={card.id} className="border-t border-line">
                              <td className="py-2 font-semibold text-ink">{playerName(card.playerId)}</td>
                              <td className="py-2 text-right text-ink-soft tabular-nums">
                                {card.bowlingOvers ?? "0.0"}
                              </td>
                              <td className="py-2 text-right text-ink-soft tabular-nums">
                                {card.runsConceded}
                              </td>
                              <td className="py-2 text-right font-bold text-ink tabular-nums">
                                {card.wickets}
                              </td>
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

      <AdminModal
        open={wicketOpen}
        title="Record wicket"
        description="Dismissed batter and fielder are saved with the ball."
        onClose={() => setWicketOpen(false)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wicket-type" className={adminLabelClass}>
              Dismissal
            </label>
            <select
              id="wicket-type"
              value={wicketType}
              onChange={(event) => setWicketType(event.target.value as WicketType)}
              className={adminFieldClass}
            >
              {wicketTypes.map((type) => (
                <option key={type} value={type}>
                  {titleCase(type)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wicket-batter" className={adminLabelClass}>
              Dismissed batter
            </label>
            <select
              id="wicket-batter"
              value={dismissedId}
              onChange={(event) => setDismissedId(event.target.value)}
              className={adminFieldClass}
            >
              {availableBatters.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </select>
          </div>
          {wicketType === "caught" || wicketType === "run_out" ? (
            <div className="sm:col-span-2">
              <label htmlFor="wicket-fielder" className={adminLabelClass}>
                Fielder
              </label>
              <select
                id="wicket-fielder"
                value={fielderId}
                onChange={(event) => setFielderId(event.target.value)}
                className={adminFieldClass}
              >
                <option value="">Select fielder</option>
                {bowlingPlayers.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setWicketOpen(false)}
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={recordWicket}
            disabled={saving}
            className={buttonStyles({ size: "md" })}
          >
            Record wicket
          </button>
        </div>
      </AdminModal>

      <AdminModal
        open={extraOpen}
        title="Record extra"
        description="Choose the extra runs, plus any runs completed by the batter on wides and no-balls."
        onClose={() => setExtraOpen(false)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="extra-type" className={adminLabelClass}>
              Extra type
            </label>
            <select
              id="extra-type"
              value={extraType}
              onChange={(event) => setExtraType(event.target.value as ExtraType)}
              className={adminFieldClass}
            >
              <option value="wide">Wide</option>
              <option value="no_ball">No ball</option>
              <option value="bye">Bye</option>
              <option value="leg_bye">Leg bye</option>
            </select>
          </div>
          <div>
            <label htmlFor="extra-runs" className={adminLabelClass}>
              Extra runs
            </label>
            <select
              id="extra-runs"
              value={extraRuns}
              onChange={(event) => setExtraRuns(Number(event.target.value))}
              className={adminFieldClass}
            >
              {[1, 2, 3, 4, 5].map((runs) => (
                <option key={runs} value={runs}>
                  {runs}
                </option>
              ))}
            </select>
          </div>
          {extraType === "wide" || extraType === "no_ball" ? (
            <div className="sm:col-span-2">
              <label htmlFor="extra-bat-runs" className={adminLabelClass}>
                Runs off the bat
              </label>
              <select
                id="extra-bat-runs"
                value={extraBatRuns}
                onChange={(event) => setExtraBatRuns(Number(event.target.value))}
                className={adminFieldClass}
              >
                {[0, 1, 2, 3, 4, 6].map((runs) => (
                  <option key={runs} value={runs}>
                    {runs}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-ink-soft">
                Only these runs are credited to the batter. Total = extras + bat runs.
              </p>
            </div>
          ) : null}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setExtraOpen(false)}
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={recordExtra}
            disabled={saving}
            className={buttonStyles({ size: "md" })}
          >
            Record extra
          </button>
        </div>
      </AdminModal>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink/95 p-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {playerName(strikerId)} · {playerName(bowlerId)}
            </p>
            <p className="text-[10px] text-white/55 tabular-nums">
              {currentPeriod ? `${currentPeriod.runs}/${currentPeriod.wickets} (${currentPeriod.overs} ov)` : "Not started"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void undo()}
            disabled={saving}
            aria-label="Undo last ball"
            className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Go to scoring controls"
            className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-ink"
          >
            <Target className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setExtraOpen(true)}
            disabled={!ready}
            aria-label="Record extra"
            className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-ink disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
