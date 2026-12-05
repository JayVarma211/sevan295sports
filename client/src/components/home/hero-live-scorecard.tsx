import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import type { MatchDetail, Player, ScoringPeriod } from "@/lib/api";

function shortCode(shortName: string | null | undefined, fullName: string | null | undefined, fallback: string): string {
  if (shortName?.trim()) return shortName.trim().toUpperCase();
  if (fullName?.trim()) {
    return fullName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();
  }
  return fallback;
}

function compactPlayerName(name: string | undefined): string {
  if (!name) return "TBA";
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] ?? "TBA";
  return `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
}

function oversToBalls(overs: string | null | undefined): number {
  if (!overs) return 0;
  const [completed, balls] = overs.split(".");
  return Number(completed || 0) * 6 + Number(balls || 0);
}

function defaultOversForFormat(format: string | null | undefined): number {
  const f = (format ?? "").toUpperCase();
  if (f.includes("10")) return 10;
  if (f.includes("50") || f.includes("ODI")) return 50;
  return 20;
}

function periodForTeam(periods: ScoringPeriod[], teamId: string | null): ScoringPeriod | undefined {
  if (!teamId) return undefined;
  return periods.find((p) => p.battingTeamId === teamId);
}

export function HeroLiveScorecard({
  match,
  tournamentName,
  oversPerMatch,
  players,
}: {
  match: MatchDetail;
  tournamentName?: string | null;
  oversPerMatch?: number;
  players: Player[];
}) {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const periods = match.periods ?? [];
  const currentPeriod =
    periods.find((p) => p.status === "live") ??
    periods[periods.length - 1] ??
    null;
  const firstPeriod = periods.find((p) => p.periodNumber === 1) ?? null;

  const homeShort = shortCode(match.homeTeamShort, match.homeTeamName, "HOM");
  const awayShort = shortCode(match.awayTeamShort, match.awayTeamName, "AWY");
  const homePeriod = periodForTeam(periods, match.homeTeamId);
  const awayPeriod = periodForTeam(periods, match.awayTeamId);

  const periodCards = (match.scorecards ?? []).filter((c) =>
    currentPeriod ? c.periodId === currentPeriod.id || !c.periodId : true,
  );

  const strikerCard = currentPeriod?.strikerId
    ? periodCards.find((c) => c.playerId === currentPeriod.strikerId)
    : undefined;
  const nonStrikerCard = currentPeriod?.nonStrikerId
    ? periodCards.find((c) => c.playerId === currentPeriod.nonStrikerId)
    : undefined;
  const bowlerCard = currentPeriod?.currentBowlerId
    ? periodCards.find((c) => c.playerId === currentPeriod.currentBowlerId)
    : undefined;

  const strikerName = compactPlayerName(
    currentPeriod?.strikerId ? playerMap.get(currentPeriod.strikerId)?.name : undefined,
  );
  const nonStrikerName = compactPlayerName(
    currentPeriod?.nonStrikerId ? playerMap.get(currentPeriod.nonStrikerId)?.name : undefined,
  );
  const bowlerName = compactPlayerName(
    currentPeriod?.currentBowlerId ? playerMap.get(currentPeriod.currentBowlerId)?.name : undefined,
  );

  const maxOvers = oversPerMatch && oversPerMatch > 0 ? oversPerMatch : defaultOversForFormat(match.format);
  const totalMatchBalls = maxOvers * 6;
  const currentBalls = oversToBalls(currentPeriod?.overs);
  const currentRuns = currentPeriod?.runs ?? 0;

  const isSecondInnings = currentPeriod?.periodNumber === 2 && Boolean(firstPeriod);
  const target = isSecondInnings && firstPeriod ? firstPeriod.runs + 1 : null;
  const runsNeeded = target !== null ? Math.max(0, target - currentRuns) : null;
  const ballsRemaining = Math.max(0, totalMatchBalls - currentBalls);
  const chasingShort =
    currentPeriod?.battingTeamId === match.awayTeamId ? awayShort : homeShort;

  const projectedScore =
    currentBalls > 0
      ? Math.round((currentRuns / currentBalls) * totalMatchBalls)
      : null;

  const headerMeta = [tournamentName, match.matchNumber || match.title]
    .filter(Boolean)
    .join(" • ") || match.format;

  return (
    <motion.aside
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Live match scorecard"
      className="w-full rounded-xl border border-white/15 bg-[#07183a]/95 p-5 text-white shadow-lg backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-flame-400/40 bg-flame-500/15 px-2.5 py-1 text-[11px] font-semibold text-flame-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flame-400" />
          LIVE
        </span>
        <p className="truncate text-xs font-medium text-slate-300">{headerMeta}</p>
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-[#05122d]/90 p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <TeamCrest
                name={match.homeTeamName ?? homeShort}
                short={homeShort}
                tone="gold"
                className="h-9 w-8 shrink-0"
              />
              <span className="font-display text-lg font-semibold tracking-tight text-white">
                {homeShort}
              </span>
            </div>
            <p className="mt-2.5 font-display text-xl font-semibold tabular-nums text-white">
              {homePeriod ? (
                <>
                  {homePeriod.runs}/{homePeriod.wickets}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    ({homePeriod.overs} ov)
                  </span>
                </>
              ) : (
                <span className="text-sm font-normal text-slate-400">Yet to bat</span>
              )}
            </p>
          </div>

          <div className="text-right">
            <div className="flex items-center justify-end gap-2.5">
              <span className="font-display text-lg font-semibold tracking-tight text-white">
                {awayShort}
              </span>
              <TeamCrest
                name={match.awayTeamName ?? awayShort}
                short={awayShort}
                tone="navy"
                className="h-9 w-8 shrink-0"
              />
            </div>
            <p className="mt-2.5 font-display text-xl font-semibold tabular-nums text-white">
              {awayPeriod ? (
                <>
                  {awayPeriod.runs}/{awayPeriod.wickets}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    ({awayPeriod.overs} ov)
                  </span>
                </>
              ) : (
                <span className="text-sm font-normal text-slate-400">Yet to bat</span>
              )}
            </p>
          </div>
        </div>

        {isSecondInnings && runsNeeded !== null ? (
          <p className="mt-3 text-right text-xs font-medium text-slate-300">
            {runsNeeded === 0
              ? `${chasingShort} reached the target`
              : `${chasingShort} need ${runsNeeded} runs in ${ballsRemaining} balls`}
          </p>
        ) : match.resultText ? (
          <p className="mt-3 text-xs font-medium text-slate-300">{match.resultText}</p>
        ) : null}

        <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-3.5">
          <div className="pr-2">
            <p className="text-[11px] font-medium text-brand-300">Batter 1</p>
            <p className="mt-1 truncate text-xs font-semibold text-white">{strikerName}</p>
            <p className="mt-0.5 text-xs tabular-nums text-slate-300">
              {strikerCard ? `${strikerCard.battingRuns} (${strikerCard.ballsFaced})` : "0 (0)"}
            </p>
          </div>

          <div className="px-2.5">
            <p className="text-[11px] font-medium text-brand-300">Batter 2</p>
            <p className="mt-1 truncate text-xs font-semibold text-white">{nonStrikerName}</p>
            <p className="mt-0.5 text-xs tabular-nums text-slate-300">
              {nonStrikerCard ? `${nonStrikerCard.battingRuns} (${nonStrikerCard.ballsFaced})` : "0 (0)"}
            </p>
          </div>

          <div className="pl-2.5">
            <p className="text-[11px] font-medium text-brand-300">Bowler</p>
            <p className="mt-1 truncate text-xs font-semibold text-white">{bowlerName}</p>
            <p className="mt-0.5 text-xs tabular-nums text-slate-300">
              {bowlerCard
                ? `${bowlerCard.wickets}-${bowlerCard.runsConceded} (${bowlerCard.bowlingOvers ?? "0.0"})`
                : "0-0 (0.0)"}
            </p>
          </div>
        </div>

        <div className="mt-3.5 border-t border-white/10 pt-3">
          <p className="text-[11px] font-medium text-brand-300">
            {isSecondInnings ? "Target Score" : "Projected Score"}
          </p>
          <p className="mt-0.5 font-display text-base font-semibold tabular-nums text-white">
            {isSecondInnings && target !== null ? (
              <>
                {target}{" "}
                {projectedScore !== null ? (
                  <span className="text-xs font-normal text-slate-400">
                    (Proj. {projectedScore})
                  </span>
                ) : null}
              </>
            ) : projectedScore !== null ? (
              <>
                {projectedScore}{" "}
                <span className="text-xs font-normal text-slate-400">
                  ({maxOvers} ov format)
                </span>
              </>
            ) : (
              <span className="text-xs font-normal text-slate-400">Calculating...</span>
            )}
          </p>
        </div>
      </div>

      <Link
        to={`/matches/${match.id}`}
        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-flame-400 px-4 text-sm font-semibold text-navy-950 transition-colors hover:bg-flame-300"
      >
        Full Scorecard
        <ArrowRight className="h-4 w-4" />
      </Link>
    </motion.aside>
  );
}
