import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState, SkeletonBlock } from "@/components/ui/states";
import { Tabs } from "@/components/ui/tabs";
import { api, type Player, type Team, type TeamJoinRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { editorialCricketImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";
import { StaggerGroup, StaggerItem } from "@/motion";

export function TeamsPage() {
  const { token, user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [requests, setRequests] = useState<TeamJoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [joining, setJoining] = useState<Team | null>(null);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const load = async () => {
      try {
        const [nextTeams, nextPlayers] = await Promise.all([
          api.teams().catch(() => []),
          api.players().catch(() => []),
        ]);
        if (!active) return;
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        if (token) {
          const nextRequests = await api.myTeamJoinRequests(token).catch(() => []);
          if (active) setRequests(nextRequests);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [token]);

  const currentPlayer = useMemo(
    () => (user ? players.find((player) => player.userId === user.id) : undefined),
    [players, user],
  );
  const joinedTeamId = currentPlayer?.teamId ?? null;
  const pendingTeamIds = useMemo(() => new Set(requests.map((request) => request.teamId)), [requests]);
  const squadCount = (teamId: string) => players.filter((player) => player.teamId === teamId).length;

  const cities = useMemo(() => {
    const unique = Array.from(new Set(teams.map((t) => t.city).filter(Boolean)));
    return [
      { id: "all", label: "All cities", count: teams.length },
      ...unique.map((c) => ({
        id: c,
        label: c,
        count: teams.filter((t) => t.city === c).length,
      })),
    ];
  }, [teams]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return teams.filter((team) => {
      const matchesCity = cityFilter === "all" || team.city === cityFilter;
      if (!matchesCity) return false;
      if (!term) return true;
      return (
        team.name.toLowerCase().includes(term) ||
        team.city.toLowerCase().includes(term) ||
        (team.captainName ?? "").toLowerCase().includes(term) ||
        (team.tournamentName ?? "").toLowerCase().includes(term)
      );
    });
  }, [cityFilter, query, teams]);

  const openJoin = (team: Team) => {
    setJoining(team);
    setMessage("");
    setFormError(null);
    setSuccess(null);
  };

  const submitJoin = async () => {
    if (!token || !joining) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const created = await api.joinTeam(token, joining.id, message.trim() || undefined);
      setRequests((rows) => [
        ...rows,
        {
          id: created.id,
          teamId: joining.id,
          status: "pending",
          message: message.trim() || null,
          requestedAt: new Date().toISOString(),
        },
      ]);
      setSuccess(`Join request sent to ${joining.name}.`);
      setJoining(null);
      setMessage("");
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to send team request.");
    } finally {
      setSubmitting(false);
    }
  };

  const joinLabel = (team: Team) => {
    if (!user) return "Login to join";
    if (!user.roles.includes("player")) return "Player access required";
    if (joinedTeamId === team.id) return "Your team";
    if (joinedTeamId) return "Already in a team";
    if (pendingTeamIds.has(team.id)) return "Request pending";
    if (squadCount(team.id) >= team.maxPlayers) return "Team full";
    return "Request to join";
  };

  const canJoin = (team: Team) =>
    Boolean(user?.roles.includes("player")) &&
    !joinedTeamId &&
    !pendingTeamIds.has(team.id) &&
    squadCount(team.id) < team.maxPlayers;

  return (
    <>
      <PageHero
        eyebrow="Clubs & Squads"
        title="Teams"
        description="The clubs, academies and corporate sides competing across ACTICOS Sports and Events tournaments."
        backgroundImage={editorialCricketImage(2)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Teams" }]}
      >
        {!joinedTeamId ? (
          <Link to="/register" className={buttonStyles({ variant: "accent", size: "md" })}>
            Register your team
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </PageHero>

      <section className="bg-surface py-14 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="Team directory"
            title="Find your side"
            description="Browse every registered squad and request a spot directly from your player account."
            action={
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search team, city or tournament"
                  aria-label="Search teams"
                  className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-ink"
                />
              </div>
            }
          />

          {cities.length > 2 ? (
            <div className="mb-8">
              <Tabs items={cities} value={cityFilter} onChange={setCityFilter} layoutId="teams-city-tabs" />
            </div>
          ) : null}

          {success ? (
            <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-ink/15 bg-accent/25 p-4 text-sm font-medium text-ink">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              {success}
            </div>
          ) : null}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <SkeletonBlock key={idx} className="h-80" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <EmptyState
              title="No teams found"
              description="Try another city filter or register a new club squad for the upcoming season."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCityFilter("all");
                  }}
                  className={buttonStyles({ variant: "outline", size: "sm" })}
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visible.map((team, index) => {
                const member = squadCount(team.id);
                const label = joinLabel(team);
                const joinable = canJoin(team);
                const totalGames = team.wins + team.losses;

                return (
                  <StaggerItem key={team.id}>
                    <article className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition-colors hover:border-ink/40">
                      <div className="flex items-start justify-between gap-3">
                        {team.logoUrl ? (
                          <img
                            src={team.logoUrl}
                            alt={`${team.name} logo`}
                            className="h-14 w-14 rounded-xl border border-line object-cover"
                          />
                        ) : (
                          <TeamCrest
                            name={team.name}
                            short={team.shortName}
                            tone={index % 2 === 0 ? "gold" : "navy"}
                            className="h-14 w-12 shrink-0 transition duration-300 group-hover:scale-105"
                          />
                        )}
                        <div className="rounded-xl border border-line bg-surface px-2.5 py-1.5 text-right">
                          <p className="text-[11px] font-semibold text-ink-soft">Record</p>
                          <p className="tabular-nums font-display text-sm font-bold text-ink">
                            {team.wins}W – {team.losses}L
                          </p>
                        </div>
                      </div>

                      <div className="mt-5">
                        <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-ink">
                          {team.name}
                        </h3>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-soft">
                          <MapPin className="h-3.5 w-3.5" />
                          {team.city}
                          {totalGames > 0 ? (
                            <span className="tabular-nums text-ink-soft/80">
                              · {Math.round((team.wins / totalGames) * 100)}% win
                            </span>
                          ) : null}
                        </p>
                      </div>

                      <div className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-ink-soft">
                        <p className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" />
                            Squad
                          </span>
                          <span className="tabular-nums font-semibold text-ink">
                            {member}/{team.maxPlayers}
                          </span>
                        </p>
                        <p className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Captain
                          </span>
                          <span className="truncate font-semibold text-ink">{team.captainName ?? "TBA"}</span>
                        </p>
                        <p className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" />
                            League
                          </span>
                          <span className="truncate font-semibold text-ink">{team.tournamentName ?? "Open"}</span>
                        </p>
                      </div>

                      <div className="mt-auto pt-5">
                        {joinable ? (
                          <button
                            type="button"
                            onClick={() => openJoin(team)}
                            className={buttonStyles({ size: "sm", className: "w-full justify-center" })}
                          >
                            Request to join
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        ) : user ? (
                          <span
                            className={cn(
                              "inline-flex h-9 w-full items-center justify-center rounded-full border text-xs font-semibold",
                              joinedTeamId === team.id
                                ? "border-ink bg-accent text-ink"
                                : pendingTeamIds.has(team.id)
                                  ? "border-ink/20 bg-surface-strong text-ink"
                                  : "border-line bg-surface text-ink-soft",
                            )}
                          >
                            {label}
                          </span>
                        ) : (
                          <Link
                            to="/login"
                            className={buttonStyles({ variant: "outline", size: "sm", className: "w-full justify-center" })}
                          >
                            Login to join
                          </Link>
                        )}
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          )}
        </Container>
      </section>

      <CtaStrip
        title="Bring your team into the league"
        description="Register your squad, receive official fixture cards and compete across Mumbai's flagship cricket tournaments."
        primaryLabel="Register a team"
        primaryTo="/register"
        secondaryLabel="See tournaments"
        secondaryTo="/bapl/tournaments"
      />

      {joining ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-ink-soft">
                  Team join request
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-ink">{joining.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setJoining(null)}
                aria-label="Close join request"
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition hover:bg-surface hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-ink-soft">
              Send a request to the team. League admin approval is required before your profile is locked to the roster.
            </p>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              placeholder="Playing role, batting order or message to the captain (optional)"
              className="mt-4 w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-ink focus:bg-white"
            />
            {formError ? <p className="mt-2 text-xs font-semibold text-red-600">{formError}</p> : null}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setJoining(null)}
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void submitJoin()}
                disabled={submitting}
                className={buttonStyles({ size: "md" })}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Send request
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
