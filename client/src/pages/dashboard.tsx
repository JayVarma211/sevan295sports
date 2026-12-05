import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Loader2,
  LogOut,
  MapPin,
  Radio,
  ShieldCheck,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { JoinTournamentModal } from "@/components/shared/join-tournament-modal";
import { TournamentCard } from "@/components/shared/tournament-card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import {
  api,
  type MatchSummary,
  type MyTournament,
  type Player,
  type PlayerStatsDetail,
  type Team as ApiTeam,
  type Tournament as ApiTournament,
} from "@/lib/api";
import { formatDateTime, profileCompletion, roleLabel } from "@/lib/format";
import { toTournamentCard } from "@/lib/mappers";
import { cn } from "@/lib/utils";

export function DashboardPage() {
  const { user, logout, token } = useAuth();
  const [tournaments, setTournaments] = useState<ApiTournament[]>([]);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [teams, setTeams] = useState<ApiTeam[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [myTournaments, setMyTournaments] = useState<MyTournament[]>([]);
  const [myStats, setMyStats] = useState<PlayerStatsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [joinNotice, setJoinNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const myTournamentRequest = token ? api.myTournaments(token).catch(() => []) : Promise.resolve([]);
    const myStatsRequest = token ? api.myPlayerStats(token).catch(() => null) : Promise.resolve(null);

    Promise.all([api.tournaments(), api.matches(), api.teams(), api.players(), myTournamentRequest, myStatsRequest])
      .then(([nextTournaments, nextMatches, nextTeams, nextPlayers, nextMyTournaments, nextMyStats]) => {
        if (!active) return;
        setTournaments(nextTournaments);
        setMatches(nextMatches);
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        setMyTournaments(nextMyTournaments);
        setMyStats(nextMyStats);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load your dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, token]);

  if (!user) return null;

  const activeTournaments = tournaments.filter((item) => item.status === "upcoming" || item.status === "live");
  const myTournamentCards = myTournaments.map((tournament, index) => toTournamentCard(tournament, index));
  const upcoming = matches.filter((item) => item.status === "upcoming");
  const live = matches.filter((item) => item.status === "live");
  const myPlayer = players.find((player) => player.email?.toLowerCase() === user.email.toLowerCase());
  const myTeams = teams.filter(
    (team) =>
      (team.captainName && team.captainName.toLowerCase() === user.name.toLowerCase()) ||
      team.id === myPlayer?.teamId,
  );
  const myTeam = myTeams.find((team) => team.id === myPlayer?.teamId) ?? myTeams[0] ?? null;
  const myMatches = myTeam
    ? matches.filter(
        (match) =>
          (match.status === "upcoming" || match.status === "live") &&
          (match.homeTeamId === myTeam.id || match.awayTeamId === myTeam.id),
      )
    : [];
  const scheduleMatches = myTeam ? myMatches : upcoming;
  const completion = profileCompletion(user);

  const stats = [
    { label: "Active tournaments", value: String(activeTournaments.length), icon: Trophy, tone: "bg-flame-50 text-flame-600" },
    { label: "My tournaments", value: String(myTournaments.length), icon: Trophy, tone: "bg-amber-50 text-amber-600" },
    { label: "My teams", value: String(myTeams.length), icon: Users, tone: "bg-sky-50 text-sky-600" },
    { label: myTeam ? "My matches" : "Upcoming matches", value: String(myTeam ? myMatches.length : upcoming.length), icon: CalendarDays, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Profile complete", value: `${completion}%`, icon: UserRound, tone: "bg-violet-50 text-violet-600" },
  ];

  const quickActions = [
    { label: "My profile", to: "/dashboard/profile", description: "Update details, photo and kit sizes." },
    { label: "My ID card", to: "/dashboard/id-card", description: "View, print or save your player ID." },
    { label: "Browse tournaments", to: "/bapl/tournaments", description: "Find an open competition near you." },
    { label: "Browse teams", to: "/teams", description: "Find a team and request to join." },
    { label: "View live scores", to: "/live", description: "Follow matches in progress right now." },
    { label: "Player directory", to: "/players", description: "Explore squads and player profiles." },
  ];

  return (
    <>
      <PageHero
        eyebrow="User dashboard"
        title="My Dashboard"
        description={`Welcome back, ${user.name.split(" ")[0]}. Your tournaments, teams and match reminders in one place.`}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "My Dashboard" }]}
      />
      <DashboardNav />

      <section className="bg-mist py-12 lg:py-16">
        <Container className="grid gap-6 lg:grid-cols-[1.65fr_1fr] lg:items-start">
          <div className="min-w-0 space-y-6">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5">
                    <span className={cn("grid h-10 w-10 place-items-center rounded-xl", stat.tone)}>
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </span>
                    <p className="mt-3 font-display text-3xl font-extrabold leading-none text-navy-900">{stat.value}</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{stat.label}</p>
                  </div>
                );
              })}
            </div>

            {myStats ? (
              <div className="home-card-light rounded-2xl p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
                      <BarChart3 className="h-4 w-4" />
                      My cricket stats
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy-950">
                      {myStats.player.playerName}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {myStats.player.teamName ?? "Free agent"} · {roleLabel(myStats.player.role)}
                    </p>
                  </div>
                  <Link to={`/players/${myStats.player.playerId}`} className={buttonStyles({ size: "sm", className: "shrink-0 px-4" })}>
                    Full profile
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {[
                    ["Matches", myStats.player.matches],
                    ["Runs", myStats.player.runs],
                    ["Average", myStats.player.average > 0 ? myStats.player.average.toFixed(2) : "—"],
                    ["Strike rate", myStats.player.strikeRate > 0 ? myStats.player.strikeRate.toFixed(1) : "—"],
                    ["Wickets", myStats.player.wickets],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-navy-50 px-3 py-3 text-center">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                      <p className="mt-1 font-display text-xl font-extrabold text-navy-950">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : !loading ? (
              <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-6 text-sm text-slate-500">
                <p className="font-display text-lg font-bold text-navy-950">Player stats not linked yet</p>
                <p className="mt-1">Complete your player profile to see your matches, runs and wickets here.</p>
                <Link to="/dashboard/profile" className={buttonStyles({ size: "sm", className: "mt-4" })}>
                  Complete profile
                </Link>
              </div>
            ) : null}

            {loading ? (
              <div className="flex items-center justify-center rounded-2xl bg-white p-12 text-sm text-slate-500 ring-1 ring-navy-950/5">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
                Loading your cricket data…
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                <p className="font-semibold">Could not load your dashboard.</p>
                <p className="mt-1">{error}</p>
                <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={buttonStyles({ size: "sm", className: "mt-4" })}>
                  Try again
                </button>
              </div>
            ) : (
              <>
                <div>
                  {joinNotice ? (
                    <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                      {joinNotice}
                    </div>
                  ) : null}
                  <SectionHeading
                    eyebrow="Registered"
                    title="My tournaments"
                    className="mb-5"
                    action={
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setJoinModalOpen(true)}
                          className={buttonStyles({ size: "sm", className: "px-3.5" })}
                        >
                          <Trophy className="h-3.5 w-3.5" />
                          Join Tournament
                        </button>
                        <Link to="/tournaments" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600">
                          Find more
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    }
                  />
                  {myTournamentCards.length > 0 ? (
                    <div className="grid gap-5 sm:grid-cols-2">
                      {myTournamentCards.map((tournament) => (
                        <TournamentCard key={tournament.id} tournament={tournament} />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-8 text-center">
                      <p className="font-display text-xl font-bold text-navy-900">No tournament registrations yet</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {myTeam ? "Register your team for an open tournament." : "Join a tournament as a Captain (create a team) or as a Player (select a team)."}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setJoinModalOpen(true)}
                          className={buttonStyles({ size: "sm" })}
                        >
                          <Trophy className="h-4 w-4" />
                          Join Tournament
                        </button>
                        <Link to="/tournaments" className={buttonStyles({ variant: "outline", size: "sm" })}>
                          Browse tournaments
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <SectionHeading eyebrow="Schedule" title={myTeam ? "My matches" : "Upcoming matches"} className="mb-5" />
                  {scheduleMatches.length > 0 ? (
                    <div className="space-y-3">
                      {scheduleMatches.slice(0, 3).map((match) => (
                        <div key={match.id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-display text-lg font-bold text-navy-900">
                              {match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5 text-navy-400" />
                                {formatDateTime(match.scheduledAt)}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-navy-400" />
                                {match.location ?? match.venueName ?? "Venue TBA"}
                              </span>
                            </div>
                          </div>
                          <Link to={`/matches/${match.id}`} className={buttonStyles({ size: "sm", className: "shrink-0 px-4" })}>
                            Match centre
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white p-6 text-sm text-slate-500 ring-1 ring-navy-950/5">
                      {myTeam ? "No matches are scheduled for your team right now." : "No upcoming matches are scheduled right now."}
                    </div>
                  )}
                </div>

                {myTeams.length > 0 ? (
                  <div>
                    <SectionHeading eyebrow="Your squads" title="Your teams" className="mb-5" />
                    <div className="grid gap-4 sm:grid-cols-2">
                      {myTeams.map((team, index) => (
                        <Link
                          key={team.id}
                          to="/teams"
                          className="group flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 transition hover:-translate-y-0.5 hover:shadow-lg"
                        >
                          <TeamCrest
                            name={team.name}
                            short={team.shortName}
                            tone={index % 2 === 0 ? "gold" : "navy"}
                            className="h-14 w-12"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-xl font-bold text-navy-900">{team.name}</p>
                            <p className="text-xs text-slate-500">{team.captainName && team.captainName.toLowerCase() === user.name.toLowerCase() ? "Captain" : "Player"} · {team.city}</p>
                          </div>
                          <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-flame-600" />
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <SectionHeading eyebrow="Your squads" title="Your teams" className="mb-5" />
                    <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-8 text-center">
                      <p className="font-display text-xl font-bold text-navy-900">You have not joined a team yet</p>
                      <p className="mt-1 text-sm text-slate-500">Browse the team directory and send a join request.</p>
                      <Link to="/teams" className={buttonStyles({ size: "sm", className: "mt-4" })}>
                        Browse teams
                      </Link>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <aside className="space-y-5">
            <div className="overflow-hidden rounded-2xl bg-navy-950 p-6 text-white">
              <div className="flex items-center gap-4">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white/15"
                  />
                ) : (
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-flame-500 font-display text-xl font-bold text-navy-950 shadow-lg">
                    {user.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-bold leading-none">{user.name}</p>
                  <p className="mt-1 truncate text-xs text-white/55">{user.email}</p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-white/45">Role</span>
                  <span className="text-right text-white/85">{user.roles.map(roleLabel).join(", ")}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-white/45">Phone</span>
                  <span className="text-right text-white/85">{user.phone || "Not added"}</span>
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/45">Profile completion</span>
                  <span className="font-semibold text-white">{completion}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-flame-500" style={{ width: `${completion}%` }} />
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <Link to="/dashboard/profile" className={buttonStyles({ variant: "white", size: "sm", className: "w-full justify-center" })}>
                  Edit my profile
                </Link>
                <Link
                  to="/dashboard/id-card"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
                >
                  View my ID card
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/70 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-900">
                <Radio className="h-5 w-5 text-red-500" />
                Live now
              </h3>
              {live.length > 0 ? (
                <div className="mt-4 space-y-2.5">
                  {live.slice(0, 2).map((match) => (
                    <Link key={match.id} to={`/matches/${match.id}`} className="block rounded-xl bg-navy-50 px-4 py-3 transition hover:bg-navy-50">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {match.homeTeamName ?? "TBC"} vs {match.awayTeamName ?? "TBC"}
                        </p>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-500">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                          Live
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500">{match.venueName ?? "Venue TBA"}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">No live matches right now. Check the schedule for what's next.</p>
              )}
              <Link to="/live" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-600 transition hover:text-flame-600">
                Live centre
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
              <h3 className="font-display text-xl font-bold text-navy-900">Quick actions</h3>
              <div className="mt-4 space-y-2">
                {quickActions.map((action) => (
                  <Link
                    key={action.label}
                    to={action.to}
                    className="group flex items-center justify-between gap-3 rounded-xl bg-navy-50 px-4 py-3 transition hover:bg-navy-50"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{action.label}</p>
                      <p className="text-xs text-slate-500">{action.description}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-flame-600" />
                  </Link>
                ))}
              </div>
            </div>

            {user.roles.some((role) => ["super_admin", "tournament_admin", "scorer"].includes(role)) ? (
              <Link
                to="/admin"
                className="flex items-center gap-3 rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 transition hover:shadow-lg"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy-900">Admin dashboard</p>
                  <p className="text-xs text-slate-500">Manage tournaments and scoring.</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 text-slate-400" />
              </Link>
            ) : null}
          </aside>
        </Container>
      </section>

      <JoinTournamentModal
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        excludeTournamentIds={myTournaments.map((t) => t.id)}
        onSuccess={(result) => {
          setJoinNotice(
            result.role === "captain"
              ? `Registered successfully! Team "${result.team.name}" is now entered.`
              : `Registered successfully! You have joined "${result.team.name}".`,
          );
          setReloadKey((k) => k + 1);
        }}
      />
    </>
  );
}
