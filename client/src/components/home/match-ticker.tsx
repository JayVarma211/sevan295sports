import { CalendarDays, ChevronRight, Radio, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import type { MatchSummary } from "@/lib/api";
import { cn } from "@/lib/utils";

function scoreLine(match: MatchSummary) {
  if (typeof match.currentRuns === "number") {
    const wickets = typeof match.currentWickets === "number" ? `/${match.currentWickets}` : "";
    const overs = match.currentOvers ? ` (${match.currentOvers})` : "";
    return `${match.currentRuns}${wickets}${overs}`;
  }
  return match.resultText ?? match.format;
}

function TickerItem({ match }: { match: MatchSummary }) {
  const isLive = match.status === "live";
  return (
    <Link
      to={`/matches/${match.id}`}
      className={cn(
        "group inline-flex shrink-0 items-center gap-3 rounded-xl border px-3.5 py-2.5 transition",
        isLive
          ? "border-flame-400/25 bg-flame-400/[0.07] hover:border-flame-400/45 hover:bg-flame-400/[0.12]"
          : "border-white/10 bg-white/[0.045] hover:border-aqua/35 hover:bg-white/[0.08]",
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em]",
          isLive ? "bg-flame-400 text-navy-950" : "bg-white/10 text-white/60",
        )}
      >
        {isLive ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-navy-950" /> : null}
        {isLive ? "Live" : match.status}
      </span>
      <span className="whitespace-nowrap text-xs font-bold text-white/90">
        {match.homeTeamShort ?? match.homeTeamName ?? "TBC"}
      </span>
      <span className="whitespace-nowrap font-display text-xs font-extrabold tabular-nums tracking-tight text-flame-300">
        {scoreLine(match)}
      </span>
      <span className="whitespace-nowrap text-xs font-bold text-white/60">
        {match.awayTeamShort ?? match.awayTeamName ?? "TBC"}
      </span>
      <ChevronRight className="h-3.5 w-3.5 text-white/25 transition group-hover:translate-x-0.5 group-hover:text-white/60" />
    </Link>
  );
}

export function MatchTicker({ matches }: { matches: MatchSummary[] }) {
  const live = matches.filter((match) => match.status === "live");
  const upcoming = matches
    .filter((match) => match.status === "upcoming" && match.scheduledAt)
    .sort((a, b) => new Date(a.scheduledAt ?? 0).getTime() - new Date(b.scheduledAt ?? 0).getTime());
  const items = [...live, ...upcoming].slice(0, 10);

  return (
    <section aria-label="Live match scoreboard ticker" className="relative z-20 -mt-9 pb-2">
      <Container>
        <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#07183a] shadow-[0_20px_50px_-28px_rgba(4,18,46,0.85)]">
          <div className="flex items-stretch">
            <div className="flex shrink-0 items-center gap-2.5 border-r border-white/10 bg-navy-950/60 px-4 py-3 sm:px-5">
              <span className="relative flex h-2 w-2">
                {live.length > 0 ? (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame-400 opacity-70" />
                ) : null}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-flame-400" />
              </span>
              <span className="text-xs font-semibold text-white">
                {live.length > 0 ? "Live now" : "Match centre"}
              </span>
            </div>

            <div className="relative min-w-0 flex-1 overflow-hidden">
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#04122e] to-transparent" aria-hidden />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#04122e] to-transparent" aria-hidden />
              {items.length > 0 ? (
                <div className="flex w-max items-center gap-2.5 px-4 py-2.5 marquee-track">
                  {[0, 1].map((copy) => (
                    <div key={copy} className="flex items-center gap-2.5" aria-hidden={copy === 1}>
                      {items.map((match) => (
                        <TickerItem key={`${copy}-${match.id}`} match={match} />
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2.5 px-4 py-3 text-xs font-medium text-white/55">
                  <Radio className="h-4 w-4 text-aqua" />
                  No fixtures are live right now — the next match will appear here automatically.
                </div>
              )}
            </div>

            <Link
              to="/live"
              className="hidden shrink-0 items-center gap-1.5 border-l border-white/10 px-5 text-xs font-bold text-white/70 transition hover:bg-white/[0.06] hover:text-white sm:flex"
            >
              All scores
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-wrap items-center gap-4 border-t border-white/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-white/35 sm:px-5">
              <span className="inline-flex items-center gap-1.5"><Trophy className="h-3.5 w-3.5 text-flame-400" /> Tournaments</span>
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-aqua" /> Fixtures</span>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
