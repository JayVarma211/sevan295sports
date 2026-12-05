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
        <div className="relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-xl border border-white/12 bg-[#07183a] p-5 text-white sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="live-match" className="text-xs font-semibold text-slate-300">
              Live match
            </h2>
            <Link to="/live" className="text-xs font-semibold text-slate-300 transition-colors hover:text-white">
              View live →
            </Link>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" aria-hidden />
            <p className="mt-4 font-display text-2xl font-semibold">No live match right now</p>
            <p className="mt-2 max-w-xs text-sm text-slate-300">Live scores appear here automatically when scoring starts.</p>
            <Link to="/live" className="mt-5 rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/15">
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
      <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-white/12 bg-[#07183a] p-5 text-white sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="live-match" className="inline-flex items-center gap-2 text-xs font-semibold text-flame-300">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame-400 opacity-80" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-flame-500" />
            </span>
            Live match
          </h2>
          <Link to={`/matches/${match.id}`} className="text-xs font-semibold text-slate-300 transition-colors hover:text-white">
            View live →
          </Link>
        </div>

        <div className="flex flex-1 flex-col justify-center py-5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="flex flex-col items-center gap-2">
              <TeamCrest name={homeName} short={match.homeTeamShort ?? initials(homeName)} tone="gold" className="h-[66px] w-[56px]" />
              <p className="text-center font-display text-lg font-semibold">{homeName}</p>
            </div>

            <div className="px-1 text-center">
              <p className="font-display text-[36px] font-bold leading-none tracking-tight text-flame-400 sm:text-[42px]">LIVE</p>
              <p className="mt-1.5 text-sm font-medium text-slate-300">{match.resultText ?? "Match in progress"}</p>
            </div>

            <div className="flex flex-col items-center gap-2">
              <TeamCrest name={awayName} short={match.awayTeamShort ?? initials(awayName)} tone="navy" className="h-[66px] w-[56px]" />
              <p className="text-center font-display text-lg font-semibold">{awayName}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-lg border border-white/10 bg-navy-950/50 py-3">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0 px-2 text-center">
                <p className="truncate whitespace-nowrap text-xs font-medium text-slate-400">
                  {stat.label}
                </p>
                <p className="mt-1 truncate font-display text-[15px] font-semibold text-white sm:text-base">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        <Link
          to={`/matches/${match.id}`}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
        >
          <span className="h-2 w-2 rounded-full bg-flame-500" aria-hidden />
          Follow ball-by-ball updates in the match centre
        </Link>
      </div>
    </section>
  );
}
