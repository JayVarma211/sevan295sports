import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Loader2,
  MapPin,
  PlusCircle,
  Radio,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Trophy,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import {
  api,
  type AdminUser,
  type AuditLog,
  type MatchSummary,
  type Player,
  type Team,
  type Tournament,
  type Venue,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateRange, formatDateTime, roleLabel, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

type Tab = "overview" | "tournaments" | "users" | "audit";

const fieldClass =
  "h-11 w-full rounded-xl border border-navy-200 bg-white px-3.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100";

function statusBadge(status: string) {
  if (status === "live") return "bg-red-50 text-red-600 ring-red-200";
  if (status === "completed") return "bg-navy-50 text-navy-600 ring-navy-200";
  if (status === "archived") return "bg-slate-100 text-slate-500 ring-slate-200";
  return "bg-flame-50 text-flame-700 ring-flame-200";
}

function CreateTournamentDialog({
  open,
  token,
  venues,
  onClose,
  onCreated,
}: {
  open: boolean;
  token: string | null;
  venues: Venue[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [format, setFormat] = useState("T20");
  const [status, setStatus] = useState("upcoming");
  const [venueId, setVenueId] = useState("");
  const [prizePool, setPrizePool] = useState("");
  const [maxTeams, setMaxTeams] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setSubmitting(true);
    try {
      await api.createTournament(token, {
        name: name.trim(),
        startDate,
        endDate,
        format,
        status,
        venueId: venueId || undefined,
        prizePool: prizePool.trim() || undefined,
        maxTeams: maxTeams ? Number(maxTeams) : undefined,
      });
      onCreated();
      setName("");
      setStartDate("");
      setEndDate("");
      setPrizePool("");
      setMaxTeams("");
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create tournament.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-navy-950/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-flame-600">New tournament</p>
            <h2 className="mt-1 font-display text-3xl font-bold leading-none text-navy-900">Create tournament</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full text-slate-400 transition hover:bg-navy-50 hover:text-navy-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="t-name" className="mb-1.5 block text-xs font-semibold text-navy-800">Tournament name</label>
            <input id="t-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Summer Cup 2026" className={fieldClass} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-start" className="mb-1.5 block text-xs font-semibold text-navy-800">Start date</label>
              <input id="t-start" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label htmlFor="t-end" className="mb-1.5 block text-xs font-semibold text-navy-800">End date</label>
              <input id="t-end" type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} className={fieldClass} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-format" className="mb-1.5 block text-xs font-semibold text-navy-800">Format</label>
              <select id="t-format" value={format} onChange={(e) => setFormat(e.target.value)} className={fieldClass}>
                <option value="T20">T20</option>
                <option value="T10">T10</option>
                <option value="ODI">ODI</option>
              </select>
            </div>
            <div>
              <label htmlFor="t-status" className="mb-1.5 block text-xs font-semibold text-navy-800">Status</label>
              <select id="t-status" value={status} onChange={(e) => setStatus(e.target.value)} className={fieldClass}>
                <option value="upcoming">Upcoming</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="t-venue" className="mb-1.5 block text-xs font-semibold text-navy-800">Venue</label>
            <select id="t-venue" value={venueId} onChange={(e) => setVenueId(e.target.value)} className={fieldClass}>
              <option value="">Venue TBA</option>
              {venues.map((venue) => (
                <option key={venue.id} value={venue.id}>{venue.name} · {venue.city}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-prize" className="mb-1.5 block text-xs font-semibold text-navy-800">Prize pool</label>
              <input id="t-prize" value={prizePool} onChange={(e) => setPrizePool(e.target.value)} placeholder="₹1,00,000" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="t-teams" className="mb-1.5 block text-xs font-semibold text-navy-800">Max teams</label>
              <input id="t-teams" type="number" min={2} max={256} value={maxTeams} onChange={(e) => setMaxTeams(e.target.value)} placeholder="16" className={fieldClass} />
            </div>
          </div>

          <button type="submit" disabled={submitting} className={buttonStyles({ size: "md", className: "w-full justify-center" })}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
            {submitting ? "Creating…" : "Create tournament"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const { user, token, isSuperAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [audit, setAudit] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminDataError, setAdminDataError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setAdminDataError(null);

    Promise.all([api.tournaments(), api.matches(), api.teams(), api.players(), api.venues()])
      .then(async ([nextTournaments, nextMatches, nextTeams, nextPlayers, nextVenues]) => {
        if (!active) return;
        setTournaments(nextTournaments);
        setMatches(nextMatches);
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        setVenues(nextVenues);

        if (isSuperAdmin && token) {
          try {
            const [nextUsers, nextAudit] = await Promise.all([api.users(token), api.auditLogs(token, 12)]);
            if (!active) return;
            setUsers(nextUsers);
            setAudit(nextAudit);
          } catch (caught) {
            if (active) setAdminDataError(caught instanceof Error ? caught.message : "Admin data could not be loaded.");
          }
        }
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load the admin dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, isSuperAdmin, token]);

  const liveMatches = matches.filter((match) => match.status === "live");
  const upcomingMatches = matches.filter((match) => match.status === "upcoming");
  const recentTournaments = useMemo(
    () =>
      [...tournaments]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [tournaments],
  );

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "tournaments", label: "Tournaments" },
    ...(isSuperAdmin
      ? [
          { key: "users" as Tab, label: "Users" },
          { key: "audit" as Tab, label: "Audit" },
        ]
      : []),
  ];

  const stats = [
    { label: "Tournaments", value: String(tournaments.length), icon: Trophy, tone: "bg-flame-50 text-flame-600" },
    { label: "Teams", value: String(teams.length), icon: Users, tone: "bg-sky-50 text-sky-600" },
    { label: "Players", value: String(players.length), icon: UserRound, tone: "bg-violet-50 text-violet-600" },
    { label: "Live matches", value: String(liveMatches.length), icon: Radio, tone: "bg-red-50 text-red-600" },
  ];

  const deleteTournament = async (tournament: Tournament) => {
    if (!token) return;
    if (!window.confirm(`Delete "${tournament.name}"? This cannot be undone.`)) return;
    setActionError(null);
    try {
      await api.deleteTournament(token, tournament.id);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to delete tournament.");
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Control room"
        title="Admin Dashboard"
        description="Real tournaments, fixtures, registrations and scoring — all from the live ACTICOS database."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Admin Dashboard" }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            {user?.roles.map(roleLabel).join(", ")}
          </span>
          {canManage ? (
            <button type="button" onClick={() => setCreateOpen(true)} className={buttonStyles({ size: "md" })}>
              <PlusCircle className="h-4 w-4" />
              Create tournament
            </button>
          ) : null}
          <Link to="/" className={buttonStyles({ variant: "outline", size: "md" })}>
            View public site
          </Link>
        </div>
      </PageHero>

      <section className="bg-mist py-10 lg:py-14">
        <Container>
          <div className="mb-8 inline-flex flex-wrap gap-1.5 rounded-2xl bg-white/90 p-1.5 shadow-[var(--shadow-card)] ring-1 ring-navy-950/[0.06] backdrop-blur-sm">
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200",
                  tab === item.key
                    ? "bg-navy-900 text-white shadow-sm"
                    : "bg-white text-navy-600 ring-1 ring-navy-100 hover:bg-navy-50",
                )}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-navy-600 ring-1 ring-navy-100 transition hover:bg-navy-50 disabled:opacity-60"
              disabled={loading}
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
              Refresh
            </button>
          </div>

          {actionError ? <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</div> : null}
          {adminDataError ? (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Admin-only data: {adminDataError}
            </div>
          ) : null}

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl bg-white p-16 text-sm text-slate-500 ring-1 ring-navy-950/5">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
              Loading live dashboard data…
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <p className="font-semibold">Could not load dashboard.</p>
              <p className="mt-1">{error}</p>
              <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={buttonStyles({ size: "sm", className: "mt-4" })}>
                Try again
              </button>
            </div>
          ) : (
            <>
              {tab === "overview" ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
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

                  <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr] xl:items-start">
                    <div className="space-y-5">
                      <div className="overflow-hidden rounded-xl border border-navy-900 bg-navy-950 text-white">
                        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                          <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold">
                            <span className="h-2 w-2 rounded-full bg-red-500" />
                            Live matches
                          </h2>
                          <Link to="/live" className="text-xs font-semibold text-white/65 transition hover:text-white">Live centre</Link>
                        </div>
                        {liveMatches.length > 0 ? (
                          <div className="divide-y divide-white/10">
                            {liveMatches.map((match) => (
                              <Link key={match.id} to={`/matches/${match.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-white/5">
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold">{match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}</p>
                                  <p className="mt-0.5 text-xs text-white/55">{match.venueName ?? "Venue TBA"} · {match.format}</p>
                                </div>
                                <span className="shrink-0 rounded-md bg-red-500/15 px-2.5 py-1 text-[11px] font-semibold text-red-300 ring-1 ring-red-400/30">Live</span>
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <p className="px-5 py-6 text-sm text-white/55">No live matches right now.</p>
                        )}
                      </div>

                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-4">
                          <h2 className="font-display text-base font-semibold text-navy-950">Upcoming fixtures</h2>
                          <span className="text-xs font-medium text-slate-500">{upcomingMatches.length} scheduled</span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {upcomingMatches.slice(0, 4).map((match) => (
                            <div key={match.id} className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <p className="text-sm font-semibold text-navy-950">{match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}</p>
                                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                                  <CalendarDays className="h-3.5 w-3.5 text-navy-400" />
                                  {formatDateTime(match.scheduledAt)}
                                </p>
                              </div>
                              <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                <MapPin className="h-3.5 w-3.5 text-navy-400" />
                                {match.location ?? match.venueName ?? "Venue TBA"}
                              </p>
                            </div>
                          ))}
                          {upcomingMatches.length === 0 ? <p className="text-sm text-slate-500">No upcoming fixtures.</p> : null}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
                        <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-900">
                          <Activity className="h-5 w-5 text-flame-500" />
                          {isSuperAdmin ? "Activity" : "Recent tournaments"}
                        </h2>
                        {isSuperAdmin && audit.length > 0 ? (
                          <ul className="mt-4 space-y-3">
                            {audit.slice(0, 6).map((log) => (
                              <li key={log.id} className="flex gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-flame-500" />
                                <div className="min-w-0">
                                  <p className="text-sm font-medium leading-snug text-navy-900">{titleCase(log.action)} · {log.entityType}</p>
                                  <p className="truncate text-xs text-slate-500">{log.userName ?? "System"} · {formatDateTime(log.createdAt)}</p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <ul className="mt-4 space-y-3">
                            {recentTournaments.map((tournament) => (
                              <li key={tournament.id} className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-navy-900">{tournament.name}</p>
                                  <p className="text-xs text-slate-500">{formatDateRange(tournament.startDate, tournament.endDate)}</p>
                                </div>
                                <span className={cn("shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1", statusBadge(tournament.status))}>
                                  {titleCase(tournament.status)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="rounded-2xl bg-navy-900 p-6 text-white">
                        <h2 className="font-display text-xl font-bold">Quick actions</h2>
                        <div className="mt-4 space-y-2">
                          {canManage ? (
                            <button type="button" onClick={() => setCreateOpen(true)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">
                              Create tournament
                              <PlusCircle className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                          <Link to="/live" className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">
                            Open live centre
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link to="/bapl/tournaments" className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white">
                            Manage tournaments
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {tab === "tournaments" ? (
                <div className="min-w-0 rounded-2xl bg-white ring-1 ring-navy-950/5">
                  <div className="flex items-center justify-between gap-4 border-b border-navy-100 px-5 py-4">
                    <h2 className="font-display text-xl font-bold text-navy-900">All tournaments</h2>
                    {canManage ? (
                      <button type="button" onClick={() => setCreateOpen(true)} className={buttonStyles({ size: "sm", className: "px-4" })}>
                        <PlusCircle className="h-3.5 w-3.5" />
                        New
                      </button>
                    ) : null}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm md:min-w-[700px]">
                      <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">Tournament</th>
                          <th className="px-3 py-3 font-semibold">Status</th>
                          <th className="hidden px-3 py-3 font-semibold md:table-cell">Teams</th>
                          <th className="hidden px-3 py-3 font-semibold md:table-cell">Venue</th>
                          {canManage ? <th className="px-5 py-3 text-right font-semibold">Action</th> : null}
                        </tr>
                      </thead>
                      <tbody>
                        {tournaments.map((tournament, index) => (
                          <tr key={tournament.id} className={cn(index > 0 && "border-t border-navy-50")}>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-navy-900">{tournament.name}</p>
                              <p className="text-xs text-slate-400">{formatDateRange(tournament.startDate, tournament.endDate)}</p>
                            </td>
                            <td className="px-3 py-3.5">
                              <span className={cn("rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1", statusBadge(tournament.status))}>
                                {titleCase(tournament.status)}
                              </span>
                            </td>
                            <td className="hidden px-3 py-3.5 text-slate-600 md:table-cell">{tournament.maxTeams ?? "—"}</td>
                            <td className="hidden px-3 py-3.5 text-slate-600 md:table-cell">{tournament.venueName ?? "TBA"}</td>
                            {canManage ? (
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => void deleteTournament(tournament)}
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </td>
                            ) : null}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {tournaments.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No tournaments yet.</p> : null}
                </div>
              ) : null}

              {tab === "users" && isSuperAdmin ? (
                <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy-950/5">
                  <div className="border-b border-navy-100 px-5 py-4">
                    <h2 className="font-display text-xl font-bold text-navy-900">Registered users</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm md:min-w-[700px]">
                      <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">User</th>
                          <th className="px-3 py-3 font-semibold">Roles</th>
                          <th className="hidden px-3 py-3 font-semibold md:table-cell">Joined</th>
                          <th className="px-5 py-3 text-right font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((account, index) => (
                          <tr key={account.id} className={cn(index > 0 && "border-t border-navy-50")}>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-navy-900">{account.name}</p>
                              <p className="text-xs text-slate-400">{account.email}</p>
                            </td>
                            <td className="px-3 py-3.5">
                              <div className="flex flex-wrap gap-1">
                                {account.roles.map((role) => (
                                  <span key={role.key} className="rounded-full bg-navy-50 px-2 py-0.5 text-[10px] font-semibold text-navy-600">
                                    {role.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="hidden px-3 py-3.5 text-slate-500 md:table-cell">{formatDateTime(account.createdAt)}</td>
                            <td className="px-5 py-3.5 text-right">
                              <span className={cn("rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1", account.isActive ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-red-50 text-red-700 ring-red-200")}>
                                {account.isActive ? "Active" : "Disabled"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {tab === "audit" && isSuperAdmin ? (
                <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:p-6">
                  <SectionHeading eyebrow="Security" title="Audit log" description="Latest administrative and scoring actions." className="mb-4" />
                  <div className="space-y-2.5">
                    {audit.map((log) => (
                      <div key={log.id} className="flex flex-col gap-1 rounded-xl bg-navy-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-navy-900">{titleCase(log.action)} · {log.entityType}</p>
                          <p className="text-xs text-slate-500">{log.userName ?? "System"} · {log.entityId ?? "—"}</p>
                        </div>
                        <p className="shrink-0 text-xs text-slate-400">{formatDateTime(log.createdAt)}</p>
                      </div>
                    ))}
                    {audit.length === 0 ? <p className="text-sm text-slate-500">No audit entries yet.</p> : null}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </Container>
      </section>

      <CreateTournamentDialog
        open={createOpen}
        token={token}
        venues={venues}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setReloadKey((key) => key + 1);
          setTab("tournaments");
        }}
      />
    </>
  );
}
