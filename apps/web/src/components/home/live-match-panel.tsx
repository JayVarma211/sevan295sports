import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import type { MatchSummary } from "@/lib/api";

function initials(name: string | null): string {
  if (!name) return "TBC";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function LiveMatchPanel({ match }: { match: MatchSummary | null }) {
  if (!match) {
    return (
      <section aria-labelledby="live-match" data-reveal className="h-full">
        <div className="relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-[20px] bg-gradient-to-br from-ink via-deep-teal to-teal p-5 text-white shadow-[0_24px_60px_-30px_rgba(3,27,43,0.72),0_0_34px_rgba(24,199,232,0.08)] ring-1 ring-aqua/25 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="live-match" className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/85">
              Live Match
            </h2>
            <Link to="/live" className="text-xs font-semibold text-white/55 transition hover:text-white">
              View Live →
            </Link>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <span className="relative flex h-3 w-3" aria-hidden>
              <span className="absolute inline-flex h-full w-full rounded-full bg-white/20" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-white/50" />
            </span>
            <p className="mt-4 font-display text-2xl font-bold">No live match right now</p>
            <p className="mt-2 max-w-xs text-sm text-white/55">Live scores appear here automatically when scoring starts.</p>
            <Link to="/live" className="mt-5 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15 transition hover:bg-white/15">
              Open match centre
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const homeName = match.homeTeamName ?? "Home team";
  const awayName = match.awayTeamName ?? "Away team";
  const stats = [
    { label: "Format", value: match.format },
    { label: "Venue", value: match.venueName ?? match.location ?? "TBA" },
    { label: "Match", value: match.matchNumber ?? match.title ?? "Live" },
  ];

  return (
    <section aria-labelledby="live-match" data-reveal className="h-full">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[20px] bg-gradient-to-br from-ink via-deep-teal to-teal p-5 text-white shadow-[0_24px_60px_-30px_rgba(3,27,43,0.72),0_0_34px_rgba(24,199,232,0.08)] ring-1 ring-aqua/25 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-aqua/15 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-brand-500/15 blur-3xl" aria-hidden />
        <div className="flex items-center justify-between gap-3">
          <h2 id="live-match" className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.16em] text-flame-300">
            <span className="relative flex h-2.5 w-2.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame-400 opacity-80" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-flame-500" />
            </span>
            Live Match
          </h2>
          <Link to={`/matches/${match.id}`} className="text-xs font-semibold text-white/55 transition hover:text-white">
            View Live →
          </Link>
        </div>

        <div className="flex flex-1 flex-col justify-center py-5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="flex flex-col items-center gap-2">
              <TeamCrest name={homeName} short={match.homeTeamShort ?? initials(homeName)} tone="gold" className="h-[66px] w-[56px]" />
              <p className="text-center font-display text-lg font-bold tracking-wide">{homeName}</p>
            </div>

            <div className="px-1 text-center">
              <p className="font-display text-[36px] font-extrabold leading-none tracking-tight text-flame-500 drop-shadow-[0_0_24px_rgba(126,217,87,0.3)] sm:text-[42px]">LIVE</p>
              <p className="mt-1.5 text-sm font-medium text-white/55">{match.resultText ?? "Match in progress"}</p>
            </div>

            <div className="flex flex-col items-center gap-2">
              <TeamCrest name={awayName} short={match.awayTeamShort ?? initials(awayName)} tone="navy" className="h-[66px] w-[56px]" />
              <p className="text-center font-display text-lg font-bold tracking-wide">{awayName}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-xl bg-white/[0.035] py-3">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0 px-2 text-center">
                <p className="truncate whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.08em] text-white/45 sm:text-[10px] sm:tracking-[0.12em]">
                  {stat.label}
                </p>
                <p className="mt-1 truncate font-display text-[15px] font-bold text-white sm:text-base">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        <Link
          to={`/matches/${match.id}`}
          className="flex items-center justify-center gap-2 rounded-xl bg-white/[0.05] px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/10"
        >
          <span className="h-2 w-2 rounded-full bg-flame-500" aria-hidden />
          Follow ball-by-ball updates in the match centre
        </Link>
      </div>
    </section>
  );
}
