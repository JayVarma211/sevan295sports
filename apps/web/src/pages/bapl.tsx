import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Loader2, MapPin, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { TournamentCard } from "@/components/shared/tournament-card";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type MatchSummary, type Standing, type Team, type Tournament, type Venue } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
import { cn } from "@/lib/utils";

export function BaplPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [liveMatches, setLiveMatches] = useState<MatchSummary[]>([]);
  const [standings, setStandings] = useState<Standing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.tournaments(), api.teams(), api.venues(), api.matches({ status: "live" })])
      .then(([nextTournaments, nextTeams, nextVenues, nextLiveMatches]) => {
        if (!active) return;
        setTournaments(nextTournaments);
        setTeams(nextTeams);
        setVenues(nextVenues);
        setLiveMatches(nextLiveMatches);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featured = useMemo(
    () =>
      tournaments.find((tournament) => tournament.status === "live") ??
      tournaments.find((tournament) => tournament.status === "upcoming") ??
      tournaments[0] ??
      null,
    [tournaments],
  );

  useEffect(() => {
    if (!featured) {
      setStandings([]);
      return;
    }
    let active = true;
    api
      .standings(featured.id)
      .then((rows) => {
        if (active) setStandings(rows);
      })
      .catch(() => {
        if (active) setStandings([]);
      });
    return () => {
      active = false;
    };
  }, [featured]);

  const activeTournaments = tournaments.filter((tournament) => tournament.status !== "completed").slice(0, 3);
  const liveMatch = liveMatches[0] ?? null;
  const cities = Array.from(
    new Set(
      [...teams.map((team) => team.city), ...venues.map((venue) => venue.city)]
        .filter((city): city is string => Boolean(city && city.trim()))
        .map((city) => city.trim()),
    ),
  ).sort();
  const stats = [
    { value: String(tournaments.length), label: "Tournaments" },
    { value: String(teams.length), label: "Teams" },
    { value: String(cities.length), label: "Cities" },
    { value: String(liveMatches.length), label: "Live now" },
  ];

  return (
    <>
      <PageHero
        eyebrow="BAPL"
        title="The league that keeps cricket moving"
        description="BAPL brings together clubs, corporates and community sides across multiple cities with professional fixtures, live scoring and a proper season structure."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "BAPL" }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/bapl/tournaments" className={buttonStyles({ size: "md" })}>
            Browse tournaments
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/tournaments" className={buttonStyles({ variant: "outline", size: "md" })}>
            Register a team
          </Link>
        </div>

        <div className="mt-7 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur">
              <p className="font-display text-2xl font-bold">{stat.value}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45">{stat.label}</p>
            </div>
          ))}
        </div>
      </PageHero>

      <section className="bg-white py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Live now"
            title="On the field this week"
            description="Follow live scores, upcoming fixtures and every result from the current BAPL season."
            action={
              <Link to="/live" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600">
                Live centre
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
            <div className="rounded-2xl bg-gradient-to-br from-[#0c1e44] to-[#071228] p-6 text-white ring-1 ring-white/10">
              {loading ? (
                <div className="flex h-full min-h-[220px] items-center justify-center text-sm text-white/60">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Loading live match…
                </div>
              ) : liveMatch ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-red-300">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                      Live match
                    </span>
                    <Link to={`/matches/${liveMatch.id}`} className="text-xs font-semibold text-white/55 transition hover:text-white">
                      Match centre →
                    </Link>
                  </div>
                  <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="flex flex-col items-center gap-2">
                      <TeamCrest name={liveMatch.homeTeamName ?? "Home"} short={liveMatch.homeTeamShort ?? "HOM"} tone="gold" className="h-16 w-14" />
                      <p className="text-center font-display text-lg font-bold">{liveMatch.homeTeamName ?? "Home team"}</p>
                    </div>
                    <div className="text-center">
                      <p className="font-display text-4xl font-extrabold leading-none">LIVE</p>
                      <p className="mt-1 text-sm text-white/55">{liveMatch.format}</p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <TeamCrest name={liveMatch.awayTeamName ?? "Away"} short={liveMatch.awayTeamShort ?? "AWY"} tone="navy" className="h-16 w-14" />
                      <p className="text-center font-display text-lg font-bold">{liveMatch.awayTeamName ?? "Away team"}</p>
                    </div>
                  </div>
                  <p className="mt-6 rounded-xl bg-white/[0.05] px-4 py-3 text-center text-sm text-white/75">
                    {liveMatch.resultText ?? `${liveMatch.venueName ?? "Venue TBA"} · ${liveMatch.matchNumber ?? "Match in progress"}`}
                  </p>
                </>
              ) : (
                <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
                  <p className="font-display text-2xl font-bold">No live match right now</p>
                  <p className="mt-2 text-sm text-white/55">Live matches appear automatically when scoring starts.</p>
                  <Link to="/live" className="mt-5 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15 transition hover:bg-white/15">
                    Open live centre
                  </Link>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-navy-900">Points table</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{featured?.name ?? "No tournament selected"}</p>
                </div>
                <Link to="/stats" className="text-xs font-semibold text-navy-500 transition hover:text-flame-600">
                  View all
                </Link>
              </div>
              <div className="mt-4 space-y-2.5">
                {standings.length > 0 ? (
                  standings.slice(0, 4).map((row, index) => (
                    <div key={row.id} className="flex items-center gap-3 rounded-xl bg-[#f7f9fe] px-3 py-2.5">
                      <span className={cn("grid h-6 w-6 place-items-center rounded-md text-[11px] font-bold", index === 0 ? "bg-flame-500 text-white" : "bg-white text-navy-600 ring-1 ring-navy-100")}>
                        {index + 1}
                      </span>
                      <span className="flex-1 text-sm font-semibold text-navy-900">{row.teamName}</span>
                      <span className="text-xs text-slate-500">{row.played}P</span>
                      <span className="text-sm font-bold text-navy-900">{row.points} pts</span>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl bg-[#f7f9fe] p-6 text-center text-sm text-slate-500">No completed matches yet.</p>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Tournaments"
            title="Active BAPL competitions"
            description="All active BAPL competitions, with dates, cities and prize pools."
            action={
              <Link to="/bapl/tournaments" className={buttonStyles({ size: "sm", className: "px-4" })}>
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {activeTournaments.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {activeTournaments.map((tournament, index) => (
                <TournamentCard key={tournament.id} tournament={toTournamentCard(tournament, index)} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center">
              <p className="font-display text-xl font-bold text-navy-900">No active tournaments</p>
              <p className="mt-1 text-sm text-slate-500">New competitions will appear here when published.</p>
              <Link to="/tournaments" className={buttonStyles({ size: "sm", className: "mt-4" })}>
                Browse tournaments
              </Link>
            </div>
          )}

          <div className="mt-8 grid gap-4 rounded-2xl border border-navy-100 bg-white p-6 sm:grid-cols-3">
            {[
              { icon: Trophy, title: "Prize pools", text: featured?.prizePool ?? "Published per tournament" },
              { icon: Users, title: "Team sizes", text: featured?.maxTeams ? `Up to ${featured.maxTeams} teams` : "Open team entries" },
              { icon: CalendarDays, title: "Formats", text: [...new Set(tournaments.map((tournament) => tournament.format))].join(", ") || "T20" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-navy-50 text-navy-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Get involved"
              title="Your team belongs here"
              description="Register once, add your squad and enter any open BAPL tournament. Live scoring and results are handled for you."
            />
            <div className="flex flex-wrap gap-3">
              <Link to="/tournaments" className={buttonStyles({ size: "md" })}>
                Find a tournament
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}
              >
                Talk to us
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-navy-100 bg-[#f9fbff] p-6">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-flame-600">
              <MapPin className="h-4 w-4" />
              Host cities
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {cities.length > 0 ? (
                cities.slice(0, 12).map((city) => (
                  <span key={city} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-navy-700 ring-1 ring-navy-100">
                    {city}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">Cities will appear as teams and venues are added.</span>
              )}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-slate-600">
              New cities are added every season. If your city is not on the list, tell us — we are always looking for host partners and grounds.
            </p>
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Want to host a BAPL leg?"
        description="Grounds, academies and clubs can partner with us to bring a BAPL tournament to their city."
        primaryLabel="Partner with us"
        primaryTo="/contact"
        secondaryLabel="All tournaments"
        secondaryTo="/bapl/tournaments"
      />
    </>
  );
}
