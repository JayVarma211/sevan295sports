import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, CalendarOff, ChevronDown, FilterX, Loader2, Plus, Search, SlidersHorizontal, Trash2 } from "lucide-react";

import {
  AdminDateInput,
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
  adminSearchClass,
} from "@/components/admin/admin-ui";
import { adminButtonStyles as buttonStyles } from "@/components/admin/admin-ui";
import { api, type BlackoutDate, type Team, type Tournament } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

function todayKey(): string {
  const now = new Date();
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

type TeamOption = { id: string; name: string };

type BlackoutTournamentGroup = {
  tournamentId: string | null;
  tournamentName: string | null;
  rows: BlackoutDate[];
};

type BlackoutTeamGroup = {
  teamId: string;
  teamName: string;
  tournaments: BlackoutTournamentGroup[];
  total: number;
};

export function AdminBlackoutsPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));

  const [blackouts, setBlackouts] = useState<BlackoutDate[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [tournamentFilter, setTournamentFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [formTournamentId, setFormTournamentId] = useState("");
  const [formTeamId, setFormTeamId] = useState("");
  const [formDates, setFormDates] = useState<{ date: string }[]>([{ date: "" }]);
  const [notice, setNotice] = useState<string | null>(null);
  const [formTeams, setFormTeams] = useState<TeamOption[]>([]);
  const [loadingFormTeams, setLoadingFormTeams] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const today = todayKey();

  useEffect(() => {
    let active = true;
    if (!token) return;

    setLoading(true);
    setError(null);
    Promise.all([api.allBlackoutDates(token), api.teams(), api.tournaments()])
      .then(([nextBlackouts, nextTeams, nextTournaments]) => {
        if (!active) return;
        setBlackouts(nextBlackouts);
        setTeams(nextTeams);
        setTournaments(nextTournaments);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load blackout dates.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, token]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return blackouts.filter((row) => {
      const matchesTournament =
        tournamentFilter === "all" ||
        (tournamentFilter === "general" ? !row.tournamentId : row.tournamentId === tournamentFilter);
      const matchesTeam = teamFilter === "all" || row.teamId === teamFilter;
      const matchesDate = !dateFilter || row.date === dateFilter;
      const matchesQuery =
        !term ||
        (row.teamName ?? "").toLowerCase().includes(term) ||
        (row.tournamentName ?? "").toLowerCase().includes(term);
      return matchesTournament && matchesTeam && matchesDate && matchesQuery;
    });
  }, [blackouts, dateFilter, query, teamFilter, tournamentFilter]);

  const teamGroups = useMemo<BlackoutTeamGroup[]>(() => {
    const teamMap = new Map<
      string,
      { teamId: string; teamName: string; tournaments: Map<string, BlackoutTournamentGroup> }
    >();

    for (const row of visible) {
      let team = teamMap.get(row.teamId);
      if (!team) {
        team = { teamId: row.teamId, teamName: row.teamName?.trim() || "Team", tournaments: new Map() };
        teamMap.set(row.teamId, team);
      }
      const groupKey = row.tournamentId ?? "__all__";
      let group = team.tournaments.get(groupKey);
      if (!group) {
        group = { tournamentId: row.tournamentId ?? null, tournamentName: row.tournamentName ?? null, rows: [] };
        team.tournaments.set(groupKey, group);
      }
      group.rows.push(row);
    }

    return [...teamMap.values()]
      .map((team) => {
        const tournaments = [...team.tournaments.values()]
          .map((group) => ({
            ...group,
            rows: [...group.rows].sort((a, b) => a.date.localeCompare(b.date)),
          }))
          .sort((a, b) => {
            if (!a.tournamentId && b.tournamentId) return -1;
            if (a.tournamentId && !b.tournamentId) return 1;
            return (a.tournamentName ?? "").localeCompare(b.tournamentName ?? "");
          });
        return {
          teamId: team.teamId,
          teamName: team.teamName,
          tournaments,
          total: tournaments.reduce((sum, group) => sum + group.rows.length, 0),
        };
      })
      .sort((a, b) => a.teamName.localeCompare(b.teamName));
  }, [visible]);

  const stats = useMemo(
    () => [
      { label: "Total blackouts", value: blackouts.length },
      { label: "Upcoming", value: blackouts.filter((row) => row.date >= today).length },
      { label: "Team-wide", value: blackouts.filter((row) => !row.tournamentId).length },
      { label: "Tournament specific", value: blackouts.filter((row) => Boolean(row.tournamentId)).length },
    ],
    [blackouts, today],
  );

  const clearFilters = () => {
    setTournamentFilter("all");
    setTeamFilter("all");
    setDateFilter("");
    setQuery("");
  };

  const loadFormTeams = async (tournamentId: string) => {
    if (!tournamentId) {
      setFormTeams(teams.map((team) => ({ id: team.id, name: team.name })));
      return;
    }
    setLoadingFormTeams(true);
    try {
      const detail = await api.tournament(tournamentId);
      setFormTeams(detail.teams.map((team) => ({ id: team.id, name: team.name })));
    } catch {
      setFormTeams(teams.map((team) => ({ id: team.id, name: team.name })));
    } finally {
      setLoadingFormTeams(false);
    }
  };

  const openCreate = () => {
    const presetTournament =
      tournamentFilter !== "all" && tournamentFilter !== "general" ? tournamentFilter : "";
    setFormTournamentId(presetTournament);
    setFormTeamId(teamFilter !== "all" ? teamFilter : "");
    setFormDates([{ date: "" }]);
    setFormError(null);
    setNotice(null);
    void loadFormTeams(presetTournament);
    setModalOpen(true);
  };

  useEffect(() => {
    if (!modalOpen) return;
    if (formTeamId && !formTeams.some((team) => team.id === formTeamId)) {
      setFormTeamId("");
    }
  }, [formTeamId, formTeams, modalOpen]);

  const handleTournamentChange = (value: string) => {
    setFormTournamentId(value);
    setFormTeamId("");
    void loadFormTeams(value);
  };

  const updateFormDate = (index: number, value: string) => {
    setFormDates((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { date: value } : row)),
    );
    setFormError(null);
  };

  const addFormDate = () => {
    setFormDates((current) => [...current, { date: "" }]);
  };

  const removeFormDate = (index: number) => {
    setFormDates((current) => (current.length > 1 ? current.filter((_, rowIndex) => rowIndex !== index) : current));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    if (!formTeamId) {
      setFormError("Select a team.");
      return;
    }

    const dates = formDates
      .map((row) => ({ date: row.date.trim() }))
      .filter((row) => row.date.length > 0);

    if (dates.length === 0) {
      setFormError("Choose at least one date.");
      return;
    }

    const uniqueDates = new Set<string>();
    for (const row of dates) {
      if (uniqueDates.has(row.date)) {
        setFormError(`Date ${formatDate(row.date)} is repeated. Remove the duplicate row.`);
        return;
      }
      uniqueDates.add(row.date);
    }

    setSaving(true);
    setFormError(null);
    setNotice(null);
    try {
      const result = await api.addBlackoutDates(token, formTeamId, {
        dates,
        tournamentId: formTournamentId || null,
      });
      const created = result.created.length;
      const skipped = result.skipped.length;
      setModalOpen(false);
      setReloadKey((key) => key + 1);
      window.dispatchEvent(new Event("acticos:data-updated"));
      setNotice(
        created > 0
          ? `${created} blackout date${created === 1 ? "" : "s"} added${
              skipped > 0
                ? `. ${skipped} skipped (${result.skipped.map((item) => formatDate(item.date)).join(", ")}).`
                : "."
            }`
          : skipped > 0
            ? `No new dates added — ${result.skipped.map((item) => `${formatDate(item.date)}: ${item.message}`).join("; ")}.`
            : "No new dates added.",
      );
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to add the blackout dates.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: BlackoutDate) => {
    if (!token) return;
    if (!window.confirm(`Remove ${formatDate(row.date)} for ${row.teamName ?? "this team"}?`)) return;
    setDeletingId(row.id);
    setError(null);
    try {
      await api.deleteBlackoutDate(token, row.teamId, row.id);
      setReloadKey((key) => key + 1);
      window.dispatchEvent(new Event("acticos:data-updated"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove the blackout date.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1480px]">
      <AdminPageHeader
        eyebrow="Management"
        title="Blackout Dates"
        description="See every team's unavailable dates and add team or tournament-specific blackouts."
        actions={
          canManage ? (
            <button type="button" onClick={openCreate} disabled={loading} className={buttonStyles({ size: "md" })}>
              <Plus className="h-4 w-4" />
              Add blackout dates
            </button>
          ) : null
        }
      />

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
          {notice}
        </div>
      ) : null}

      <div className={cn("mt-6 grid grid-cols-2 xl:grid-cols-4", adminCardClass)}>
        {stats.map((stat) => (
          <div key={stat.label} className="p-4">
            <p className="tabular-nums font-display text-2xl font-semibold leading-none text-ink">{stat.value}</p>
            <p className="mt-1.5 text-xs text-ink-soft">{stat.label}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setShowFilters((open) => !open)}
        aria-expanded={showFilters}
        aria-controls="blackout-filters"
        className={cn(
          buttonStyles({ variant: "outline", size: "sm", className: "mt-4 w-full justify-between" }),
          "md:hidden",
        )}
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {[tournamentFilter, teamFilter, dateFilter, query].filter((value) => value && value !== "all").length > 0
            ? ` (${[tournamentFilter, teamFilter, dateFilter, query].filter((value) => value && value !== "all").length})`
            : ""}
        </span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", showFilters && "rotate-180")} />
      </button>

      <div
        id="blackout-filters"
        className={cn(
          "mt-3 rounded-xl bg-white p-3.5 md:mt-4",
          showFilters ? "block" : "hidden md:block",
        )}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="block">
            <span className="mb-1 block text-xs text-ink-soft">Tournament</span>
            <select
              value={tournamentFilter}
              onChange={(event) => setTournamentFilter(event.target.value)}
              className={adminFieldClass}
            >
              <option value="all">All tournaments</option>
              <option value="general">Team-wide (no tournament)</option>
              {tournaments.map((tournament) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-ink-soft">Team</span>
            <select value={teamFilter} onChange={(event) => setTeamFilter(event.target.value)} className={adminFieldClass}>
              <option value="all">All teams</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-ink-soft">Date</span>
            <AdminDateInput
              value={dateFilter}
              onChange={setDateFilter}
              ariaLabel="Filter by date"
              placeholder="Any date"
            />
          </label>

          <div className="sm:col-span-2 xl:col-span-1">
            <span className="mb-1 block text-xs text-ink-soft">Search</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Team or tournament"
                className={adminSearchClass}
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              className={buttonStyles({ variant: "outline", size: "sm", className: "h-10 w-full justify-center" })}
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear filters
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className={cn("flex items-center justify-center p-14 text-sm text-ink-soft", adminCardClass)}>
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
            Loading blackout dates…
          </div>
        ) : visible.length === 0 ? (
          <div className={cn("p-12 text-center", adminCardClass)}>
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink text-accent">
              <CalendarOff className="h-5 w-5" />
            </span>
            <p className="mt-4 font-display text-lg font-semibold text-ink">No blackout dates found</p>
            <p className="mt-1.5 text-sm text-ink-soft">
              {blackouts.length === 0
                ? "No team has marked any unavailable dates yet."
                : "Try a different tournament, team or date filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {teamGroups.map((team) => {
              const teamLogo = teams.find((item) => item.id === team.teamId)?.logoUrl;
              return (
              <section key={team.teamId} className={cn("p-5 sm:p-6", adminCardClass)}>
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {teamLogo ? (
                      <img
                        src={teamLogo}
                        alt={`${team.teamName} logo`}
                        loading="lazy"
                        className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
                      />
                    ) : (
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-ink text-xs font-semibold tracking-wider text-accent sm:h-14 sm:w-14">
                        {team.teamName.includes(" ") ? initials(team.teamName) : team.teamName.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-semibold text-ink">{team.teamName}</p>
                      <p className="text-xs text-ink-soft">
                        {team.total} blackout {team.total === 1 ? "date" : "dates"} · {team.tournaments.length}{" "}
                        {team.tournaments.length === 1 ? "group" : "groups"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  {team.tournaments.map((group) => (
                    <div key={group.tournamentId ?? "__all__"}>
                      <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-soft">
                        <CalendarOff className="h-3 w-3" />
                        {group.tournamentId
                          ? group.tournamentName ?? "Tournament"
                          : "All tournaments (team-wide)"}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {group.rows.map((row) => (
                          <div
                            key={row.id}
                            className="group inline-flex max-w-full items-center gap-2 rounded-md bg-surface py-1.5 pl-3 pr-1.5 transition-colors hover:bg-red-50"
                          >
                            <p className="whitespace-nowrap text-xs font-bold tabular-nums text-ink">
                              {formatDate(row.date)}
                            </p>
                            {canManage ? (
                              <button
                                type="button"
                                onClick={() => void handleDelete(row)}
                                disabled={deletingId === row.id}
                                aria-label={`Remove blackout date ${row.date}`}
                                className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-soft/60 transition hover:bg-white hover:text-red-600 disabled:opacity-50"
                              >
                                {deletingId === row.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              );
            })}
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        title="Add Blackout Dates"
        description="Add one or more unavailable dates. Block a team for one tournament, or leave the tournament empty to block it everywhere."
        onClose={() => setModalOpen(false)}
        size="md"
      >
        {formError ? (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="bl-tournament" className={adminLabelClass}>
              Tournament
            </label>
            <select
              id="bl-tournament"
              value={formTournamentId}
              onChange={(event) => handleTournamentChange(event.target.value)}
              className={adminFieldClass}
            >
              <option value="">All tournaments (team-wide)</option>
              {tournaments.map((tournament) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-ink-soft">
              Leave empty to block the team across every tournament. Pick a tournament to block only that competition.
            </p>
          </div>

          <div>
            <label htmlFor="bl-team" className={adminLabelClass}>
              Team *
            </label>
            <select
              id="bl-team"
              required
              value={formTeamId}
              onChange={(event) => setFormTeamId(event.target.value)}
              className={adminFieldClass}
              disabled={loadingFormTeams}
            >
              <option value="">{loadingFormTeams ? "Loading teams…" : "-- Select team --"}</option>
              {formTeams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
            {formTournamentId && formTeams.length === 0 && !loadingFormTeams ? (
              <p className="mt-1.5 text-xs text-amber-700">
                No teams are registered for this tournament. Choose another tournament or use “All tournaments”.
              </p>
            ) : null}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={adminLabelClass}>Dates *</span>
              <button
                type="button"
                onClick={addFormDate}
                disabled={formDates.length >= 60}
                className={buttonStyles({ variant: "outline", size: "sm", className: "h-8 px-3 text-[11px]" })}
              >
                <Plus className="h-3.5 w-3.5" />
                Add another date
              </button>
            </div>

            <div className="mt-2 space-y-2">
              {formDates.map((row, index) => (
                <div key={index} className="flex items-center gap-2">
                  <AdminDateInput
                    value={row.date}
                    onChange={(value) => updateFormDate(index, value)}
                    ariaLabel={`Blackout date ${index + 1}`}
                    placeholder="Select date"
                    className="min-w-0 flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeFormDate(index)}
                    disabled={formDates.length === 1}
                    aria-label={`Remove blackout date ${index + 1}`}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-red-500 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-ink-soft">
              Add as many dates as you need. Duplicate or already-blocked dates are skipped.
            </p>
          </div>

          <div className="flex flex-col-reverse items-stretch gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className={buttonStyles({ size: "md" })}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {saving ? "Saving…" : "Add blackout dates"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
