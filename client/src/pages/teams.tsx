import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, CalendarDays, Loader2, MapPin, Search, ShieldCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { TeamCrest } from "@/components/home/team-crest";
import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type Player, type Team, type TeamJoinRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export function TeamsPage() {
  const { token, user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [requests, setRequests] = useState<TeamJoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [joining, setJoining] = useState<Team | null>(null);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const load = async () => {
      try {
        const [nextTeams, nextPlayers] = await Promise.all([api.teams(), api.players()]);
        if (!active) return;
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        if (token) {
          const nextRequests = await api.myTeamJoinRequests(token);
          if (active) setRequests(nextRequests);
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load teams.");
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

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return teams;
    return teams.filter(
      (team) =>
        team.name.toLowerCase().includes(term) ||
        team.city.toLowerCase().includes(term) ||
        (team.captainName ?? "").toLowerCase().includes(term) ||
        (team.tournamentName ?? "").toLowerCase().includes(term),
    );
  }, [query, teams]);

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
        eyebrow="Clubs & squads"
        title="Teams"
        description="The clubs, academies and corporate sides competing across ACTICOS Sports and Events tournaments."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Teams" }]}
      >
        {!joinedTeamId ? (
          <Link to="/register" className={buttonStyles({ size: "md" })}>
            Register your team
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </PageHero>

      <section className="bg-mist py-12 lg:py-16">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading eyebrow="Team directory" title="Find your side" description="Browse every registered team and request to join one from your player account." />
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search team, city or tournament"
                className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
              />
            </div>
          </div>

          {success ? (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              {success}
            </div>
          ) : null}

          {loading ? (
            <div className="mt-8 flex items-center justify-center rounded-2xl bg-white p-16 text-sm text-slate-500 ring-1 ring-navy-950/5">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
              Loading teams…
            </div>
          ) : error ? (
            <div className="mt-8 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          ) : visible.length === 0 ? (
            <div className="mt-8 rounded-2xl bg-white p-12 text-center ring-1 ring-navy-950/5">
              <p className="font-display text-2xl font-bold text-navy-900">No teams found</p>
              <p className="mt-2 text-sm text-slate-500">Try another search or register a new team.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visible.map((team, index) => {
                const member = squadCount(team.id);
                const label = joinLabel(team);
                const joinable = canJoin(team);
                return (
                  <article key={team.id} className="group flex flex-col rounded-2xl bg-white p-5 text-center shadow-[0_12px_35px_-24px_rgba(13,27,58,0.4)] ring-1 ring-navy-950/5 transition hover:-translate-y-1 hover:shadow-[0_24px_45px_-24px_rgba(13,27,58,0.45)]">
                    {team.logoUrl ? (
                      <img src={team.logoUrl} alt={`${team.name} logo`} className="mx-auto h-20 w-20 rounded-2xl object-cover ring-1 ring-navy-100" />
                    ) : (
                      <TeamCrest name={team.name} short={team.shortName} tone={index % 2 === 0 ? "gold" : "navy"} className="mx-auto h-20 w-16 transition duration-300 group-hover:scale-105" />
                    )}
                    <h3 className="mt-4 font-display text-xl font-bold leading-tight text-navy-900">{team.name}</h3>
                    <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-navy-400" />
                      {team.city}
                    </p>
                    <div className="mt-4 w-full space-y-1.5 border-t border-navy-50 pt-3 text-left text-xs text-slate-500">
                      <p className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-navy-400" />Squad</span><span className="font-semibold text-navy-800">{member}/{team.maxPlayers}</span></p>
                      <p className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-navy-400" />Captain</span><span className="truncate font-semibold text-navy-800">{team.captainName ?? "TBA"}</span></p>
                      <p className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-navy-400" />Event</span><span className="truncate font-semibold text-navy-800">{team.tournamentName ?? "General"}</span></p>
                    </div>
                    {joinable ? (
                      <button type="button" onClick={() => openJoin(team)} className={buttonStyles({ size: "sm", className: "mt-4 w-full justify-center px-4" })}>
                        Request to join
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : user ? (
                      <span className={cn("mt-4 inline-flex h-9 items-center justify-center rounded-full px-4 text-xs font-semibold", joinedTeamId === team.id ? "bg-emerald-50 text-emerald-700" : pendingTeamIds.has(team.id) ? "bg-amber-50 text-amber-700" : "bg-navy-50 text-slate-500")}>
                        {label}
                      </span>
                    ) : (
                      <Link to="/login" className={buttonStyles({ variant: "ghost", size: "sm", className: "mt-4 w-full justify-center border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
                        Login to join
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      <CtaStrip
        title="Bring your team into the league"
        description="Register your squad, get a team profile and compete in ACTICOS tournaments across the season."
        primaryLabel="Register a team"
        primaryTo="/register"
        secondaryLabel="See tournaments"
        secondaryTo="/bapl/tournaments"
      />

      {joining ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-flame-600">Team join request</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-navy-900">{joining.name}</h2>
              </div>
              <button type="button" onClick={() => setJoining(null)} aria-label="Close join request" className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-navy-50 hover:text-navy-700">
                <XIcon />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-500">Send a request to the team. Admin approval is required before you are added.</p>
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={3} placeholder="Message to the team (optional)" className="mt-4 w-full rounded-xl border border-navy-200 bg-white px-3.5 py-3 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100" />
            {formError ? <p className="mt-2 text-xs font-medium text-red-600">{formError}</p> : null}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setJoining(null)} className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
                Cancel
              </button>
              <button type="button" onClick={() => void submitJoin()} disabled={submitting} className={buttonStyles({ size: "md" })}>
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

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
