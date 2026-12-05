import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, CalendarDays, Loader2, MapPin, Trophy, Youtube } from "lucide-react";
import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type MatchDetail, type MatchSummary, type Standing } from "@/lib/api";
import { formatDateTime, safeYoutubeUrl } from "@/lib/format";
import { useMatchesRealtime } from "@/lib/realtime";
import { useNeonLiveMatchesRealtime, useNeonStandingsRealtime } from "@/lib/realtime-neon";
import { cn } from "@/lib/utils";

const crestTones = ["gold", "navy"] as const;

function shortName(name: string | null) {
  return (name ?? "TBC").split(" ").map((part) => part[0]).join("").slice(0, 3).toUpperCase();
}

export function LivePage() {
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [liveDetails, setLiveDetails] = useState<Record<string, MatchDetail>>({});
  const [standings, setStandings] = useState<Standing[]>([]);
  const [standingsLabel, setStandingsLabel] = useState("");
  const [standingsTournamentId, setStandingsTournamentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (refreshKey === 0) setLoading(true);
    setError(null);
    Promise.all([api.matches(), api.tournaments()])
      .then(async ([nextMatches, tournaments]) => {
        if (!active) return;
        setMatches(nextMatches);
        const live = nextMatches.filter((match) => match.status === "live").slice(0, 4);
        const details = await Promise.all(
          live.map(async (match) => {
            try {
              return [match.id, await api.match(match.id)] as const;
            } catch {
              return null;
            }
          }),
        );
        if (!active) return;
        setLiveDetails(Object.fromEntries(details.filter(Boolean) as Array<readonly [string, MatchDetail]>));
        const tournament = tournaments.find((item) => item.status === "live") ?? tournaments.find((item) => item.status === "upcoming");
        if (tournament) {
          setStandingsLabel(tournament.name);
          setStandingsTournamentId(tournament.id);
          try {
            const rows = await api.standings(tournament.id);
            if (active) setStandings(rows);
          } catch {
            if (active) setStandings([]);
          }
        }
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load live scores.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(() => setRefreshKey((key) => key + 1), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const live = matches.filter((match) => match.status === "live");
  const upcoming = [...matches]
    .filter((match) => match.status === "upcoming")
    .sort((a, b) => {
      const aTime = a.scheduledAt ? new Date(a.scheduledAt).getTime() : Number.POSITIVE_INFINITY;
      const bTime = b.scheduledAt ? new Date(b.scheduledAt).getTime() : Number.POSITIVE_INFINITY;
      return aTime - bTime;
    })
    .slice(0, 4);
  const completed = [...matches]
    .filter((match) => match.status === "completed")
    .sort((a, b) => {
      const aTime = a.scheduledAt ? new Date(a.scheduledAt).getTime() : 0;
      const bTime = b.scheduledAt ? new Date(b.scheduledAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 3);
  const points = useMemo(() => standings.slice(0, 5), [standings]);
  const watchedMatchIds = useMemo(
    () => [...live, ...upcoming].slice(0, 8).map((match) => match.id),
    [live, upcoming],
  );
  useMatchesRealtime(
    watchedMatchIds,
    () => setRefreshKey((key) => key + 1),
    watchedMatchIds.length > 0,
  );
  useNeonLiveMatchesRealtime(() => setRefreshKey((key) => key + 1));
  useNeonStandingsRealtime(
    standingsTournamentId,
    () => setRefreshKey((key) => key + 1),
    Boolean(standingsTournamentId),
  );

  const scoreFor = (match: MatchSummary) => {
    const detail = liveDetails[match.id];
    const period = detail?.periods.find((item) => item.status === "live") ?? detail?.periods[detail.periods.length - 1];
    return period ? `${period.runs}/${period.wickets} (${period.overs} ov)` : "Live";
  };

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist">
        <div className="flex items-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
          Loading live centre…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist p-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <AlertCircle className="mx-auto h-6 w-6" />
          <p className="mt-3 font-semibold">Unable to load live scores</p>
          <p className="mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Live centre"
        title="Live Scores"
        description="Ball-by-ball scores, upcoming fixtures and the latest results from every ACTICOS tournament."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Live Scores" }]}
      />

      <section className="bg-mist py-12 lg:py-16">
        <Container>
          <SectionHeading
            eyebrow="Live now"
            title="Matches in progress"
            description="Scores update as each ball is recorded by the official scorer."
            action={
              <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-red-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                {live.length} live
              </span>
            }
          />
          {live.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-sm text-slate-500 ring-1 ring-navy-950/5">No live matches right now.</div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {live.map((match, index) => {
                const youtubeUrl = safeYoutubeUrl(match.youtubeLiveUrl);
                return (
                <article key={match.id} className="overflow-hidden rounded-[20px] bg-navy-950 p-6 text-white ring-1 ring-aqua/20">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-flame-300">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-flame-500" />
                      Live
                    </span>
                    <span className="text-xs text-white/50">{match.venueName ?? match.location ?? "Venue TBA"}</span>
                  </div>
                  <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="flex flex-col items-center gap-2">
                      <TeamCrest name={match.homeTeamName ?? "Team A"} short={match.homeTeamShort ?? shortName(match.homeTeamName)} tone={crestTones[index % 2]} className="h-16 w-14" />
                      <p className="text-center font-display text-lg font-bold">{match.homeTeamName ?? "Team A"}</p>
                    </div>
                    <div className="text-center">
                      <p className="font-display text-4xl font-extrabold leading-none">{scoreFor(match)}</p>
                      <p className="mt-1 text-xs text-white/55">{match.title ?? "Innings in progress"}</p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <TeamCrest name={match.awayTeamName ?? "Team B"} short={match.awayTeamShort ?? shortName(match.awayTeamName)} tone={crestTones[(index + 1) % 2]} className="h-16 w-14" />
                      <p className="text-center font-display text-lg font-bold">{match.awayTeamName ?? "Team B"}</p>
                    </div>
                  </div>
                  <p className="mt-4 rounded-xl bg-white/[0.05] px-4 py-2.5 text-center text-sm text-white/75">{match.resultText ?? "Live commentary and scorecard available."}</p>
                  <div className={cn("mt-4 grid gap-2", youtubeUrl && "sm:grid-cols-2")}>
                    <Link to={`/matches/${match.id}`} className="flex items-center justify-center gap-2 rounded-xl bg-white/[0.08] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.14]">
                      Open match centre
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    {youtubeUrl ? (
                      <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500">
                        <Youtube className="h-4 w-4" />
                        Watch live
                      </a>
                    ) : null}
                  </div>
                </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <SectionHeading eyebrow="Fixtures" title="Upcoming matches" className="mb-5" />
            <div className="space-y-3">
              {upcoming.length === 0 ? <p className="text-sm text-slate-500">No upcoming matches scheduled.</p> : upcoming.map((match) => {
                const youtubeUrl = safeYoutubeUrl(match.youtubeLiveUrl);
                return (
                <div key={match.id} className="flex flex-col gap-3 rounded-2xl border border-navy-100 bg-[#f9fbff] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-xl font-bold text-navy-900">{match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-navy-400" />{formatDateTime(match.scheduledAt)}</span>
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-navy-400" />{match.venueName ?? match.location ?? "Venue TBA"}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link to={`/matches/${match.id}`} className={buttonStyles({ variant: "ghost", size: "sm", className: "border border-navy-200 bg-white text-navy-700 hover:bg-navy-50" })}>Match centre</Link>
                    {youtubeUrl ? (
                      <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className={buttonStyles({ size: "sm", className: "bg-red-600 text-white hover:bg-red-500" })}>
                        <Youtube className="h-3.5 w-3.5" />
                        Watch
                      </a>
                    ) : null}
                  </div>
                </div>
                );
              })}
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Standings" title={standingsLabel ? `${standingsLabel} table` : "Points table"} className="mb-5" />
            <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white">
              {points.length === 0 ? <p className="p-5 text-sm text-slate-500">Standings will appear once a tournament is live.</p> : points.map((row, index) => (
                <div key={row.teamId} className={cn("flex items-center gap-3 px-4 py-3", index > 0 && "border-t border-navy-50")}>
                  <span className={cn("grid h-6 w-6 place-items-center rounded-md text-[11px] font-bold", index === 0 ? "bg-flame-500 text-white" : "bg-navy-50 text-navy-600")}>{index + 1}</span>
                  <span className="flex-1 text-sm font-semibold text-navy-900">{row.teamName}</span>
                  <span className="text-xs text-slate-500">{row.won}W</span>
                  <span className="text-sm font-bold text-navy-900">{row.points}</span>
                </div>
              ))}
              <Link to="/stats" className="flex items-center justify-between border-t border-navy-100 bg-navy-50/60 px-4 py-3 text-xs font-semibold text-navy-600 transition hover:bg-navy-50">Full standings<ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-mist py-14 lg:py-18">
        <Container>
          <SectionHeading eyebrow="Results" title="Recent matches" description="Completed games and final scorecards." action={<Link to="/tournaments" className={buttonStyles({ size: "sm", className: "px-4" })}>All tournaments<ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <div className="grid gap-4 md:grid-cols-3">
            {completed.length === 0 ? <p className="text-sm text-slate-500">No completed matches yet.</p> : completed.map((match) => {
              const youtubeUrl = safeYoutubeUrl(match.youtubeLiveUrl);
              return (
              <div key={match.id} className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5">
                <Link to={`/matches/${match.id}`} className="block transition hover:-translate-y-0.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200"><Trophy className="h-3 w-3" />Completed</span>
                  <p className="mt-3 font-display text-lg font-bold leading-tight text-navy-900">{match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}</p>
                  <p className="mt-1 text-sm font-medium text-flame-600">{match.resultText ?? "Result published"}</p>
                  <p className="mt-2 text-xs text-slate-500">{formatDateTime(match.scheduledAt)}</p>
                </Link>
                {youtubeUrl ? (
                  <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 ring-1 ring-red-100 transition hover:bg-red-100">
                    <Youtube className="h-3.5 w-3.5" />
                    Watch on YouTube
                  </a>
                ) : null}
              </div>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaStrip title="Want live scoring at your event?" description="Every ACTICOS-managed match gets ball-by-ball scoring, a public scorecard and real-time updates." primaryLabel="Talk to us" primaryTo="/contact" secondaryLabel="Our services" secondaryTo="/services" />
    </>
  );
}
