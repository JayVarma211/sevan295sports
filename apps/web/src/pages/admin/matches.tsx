import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Pencil, Plus, Search, Trash2, Youtube } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type MatchInput, type MatchSummary, type Team, type Tournament } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusOptions = ["upcoming", "live", "completed", "postponed", "cancelled"] as const;
const formatOptions = ["T20", "T10", "ODI"] as const;
const filterStatuses = ["all", "upcoming", "live", "completed"] as const;
const entryTypes = [
  { value: "match", label: "Match" },
  { value: "practice", label: "Practice" },
  { value: "other", label: "Other" },
] as const;

type MatchForm = {
  title: string;
  entryType: string;
  status: string;
  tournamentId: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string;
  time: string;
  dateTbd: boolean;
  location: string;
  format: string;
  description: string;
  matchNumber: string;
  youtubeLiveUrl: string;
};

const emptyForm: MatchForm = {
  title: "",
  entryType: "match",
  status: "upcoming",
  tournamentId: "",
  homeTeamId: "",
  awayTeamId: "",
  date: "",
  time: "",
  dateTbd: false,
  location: "",
  format: "T20",
  description: "",
  matchNumber: "",
  youtubeLiveUrl: "",
};

function parseSchedule(value: string | null): { date: string; time: string; tbd: boolean } {
  if (!value) return { date: "", time: "", tbd: false };
  const trimmed = value.trim();
  if (/^tbd$/i.test(trimmed)) return { date: "", time: "", tbd: true };
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return { date: trimmed, time: "", tbd: false };
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return { date: "", time: "", tbd: false };
  const pad = (part: number) => String(part).padStart(2, "0");
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
    tbd: false,
  };
}

function scheduleLabel(value: string | null): string {
  if (!value) return "TBC";
  if (/^tbd$/i.test(value.trim())) return "TBD";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return formatDate(value);
  return formatDateTime(value);
}

function entryLabel(value: string) {
  return entryTypes.find((type) => type.value === value)?.label ?? titleCase(value);
}

function entryBadge(value: string) {
  if (value === "practice") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (value === "other") return "bg-sky-50 text-sky-700 ring-sky-200";
  return "bg-flame-50 text-flame-700 ring-flame-200";
}

function statusBadge(status: string) {
  if (status === "live") return "bg-red-50 text-red-600 ring-red-200";
  if (status === "completed") return "bg-emerald-50 text-emerald-600 ring-emerald-200";
  if (status === "postponed" || status === "cancelled") return "bg-slate-100 text-slate-500 ring-slate-200";
  return "bg-flame-50 text-flame-700 ring-flame-200";
}

function fixtureTitle(match: MatchSummary) {
  if (match.title?.trim()) return match.title;
  if (match.homeTeamName || match.awayTeamName) {
    return `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`;
  }
  return entryLabel(match.entryType);
}

export function AdminMatchesPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [tournamentFilter, setTournamentFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MatchSummary | null>(null);
  const [form, setForm] = useState<MatchForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.matches(), api.tournaments(), api.teams()])
      .then(([nextMatches, nextTournaments, nextTeams]) => {
        if (!active) return;
        setMatches(nextMatches);
        setTournaments(nextTournaments);
        setTeams(nextTeams);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load matches.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const tournamentName = (id: string | null) => (id ? tournaments.find((tournament) => tournament.id === id)?.name ?? "—" : "General");

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return matches.filter((match) => {
      const matchesStatus = statusFilter === "all" || match.status === statusFilter;
      const matchesTournament =
        tournamentFilter === "all" ||
        (tournamentFilter === "general" ? !match.tournamentId : match.tournamentId === tournamentFilter);
      const matchesQuery =
        !term ||
        (match.title ?? "").toLowerCase().includes(term) ||
        (match.homeTeamName ?? "").toLowerCase().includes(term) ||
        (match.awayTeamName ?? "").toLowerCase().includes(term) ||
        (match.location ?? "").toLowerCase().includes(term) ||
        (match.venueName ?? "").toLowerCase().includes(term) ||
        (match.matchNumber ?? "").toLowerCase().includes(term);
      return matchesStatus && matchesTournament && matchesQuery;
    });
  }, [matches, query, statusFilter, tournamentFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      tournamentId: tournamentFilter !== "all" && tournamentFilter !== "general" ? tournamentFilter : "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (match: MatchSummary) => {
    const schedule = parseSchedule(match.scheduledAt);
    setEditing(match);
    setForm({
      title: match.title ?? "",
      entryType: match.entryType || "match",
      status: match.status,
      tournamentId: match.tournamentId ?? "",
      homeTeamId: match.homeTeamId ?? "",
      awayTeamId: match.awayTeamId ?? "",
      date: schedule.date,
      time: schedule.time,
      dateTbd: schedule.tbd,
      location: match.location ?? match.venueName ?? "",
      format: match.format,
      description: match.description ?? "",
      matchNumber: match.matchNumber ?? "",
      youtubeLiveUrl: match.youtubeLiveUrl ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const update = <K extends keyof MatchForm>(key: K, value: MatchForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    if (form.homeTeamId && form.homeTeamId === form.awayTeamId) {
      setFormError("Team A and Team B must be different.");
      return;
    }
    if (!form.date && form.time && !form.dateTbd) {
      setFormError("Choose a date (or set TBD) before adding a time.");
      return;
    }
    setSaving(true);
    setFormError(null);

    const homeName = teams.find((team) => team.id === form.homeTeamId)?.name;
    const awayName = teams.find((team) => team.id === form.awayTeamId)?.name;
    const typeLabel = entryLabel(form.entryType);
    const defaultTitle =
      homeName && awayName
        ? `${homeName} vs ${awayName}`
        : homeName
          ? `${homeName} · ${typeLabel}`
          : typeLabel;
    const scheduledAt = form.dateTbd ? "TBD" : form.date ? (form.time ? `${form.date}T${form.time}` : form.date) : null;

    const payload: MatchInput = {
      title: form.title.trim() || defaultTitle,
      entryType: form.entryType,
      status: form.status,
      tournamentId: form.tournamentId || null,
      homeTeamId: form.homeTeamId || null,
      awayTeamId: form.awayTeamId || null,
      scheduledAt,
      location: form.location.trim() || null,
      format: form.format,
      description: form.description.trim() || null,
      matchNumber: form.matchNumber || null,
      youtubeLiveUrl: form.youtubeLiveUrl.trim() || null,
    };

    try {
      if (editing) await api.updateMatch(token, editing.id, payload);
      else await api.createMatch(token, payload);
      setModalOpen(false);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to save schedule entry.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (match: MatchSummary) => {
    if (!token) return;
    if (!window.confirm(`Delete "${fixtureTitle(match)}"?`)) return;
    setActionError(null);
    try {
      await api.deleteMatch(token, match.id);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to delete schedule entry.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Matches & Schedule"
        description="Schedule matches, practices and custom entries with teams, venues and timing."
        actions={
          canManage ? (
            <button type="button" onClick={openCreate} className={buttonStyles({ size: "md", className: "px-5" })}>
              <Plus className="h-4 w-4" />
              New match / schedule
            </button>
          ) : null
        }
      />

      {actionError ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {actionError}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {filterStatuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                statusFilter === status
                  ? "bg-navy-900 text-white shadow-sm"
                  : "bg-white text-navy-600 ring-1 ring-navy-100 hover:bg-navy-50",
              )}
            >
              {status === "all" ? "All" : titleCase(status)}
              <span className={cn("ml-2 text-[11px]", statusFilter === status ? "text-white/60" : "text-slate-400")}>
                {status === "all" ? matches.length : matches.filter((match) => match.status === status).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            value={tournamentFilter}
            onChange={(event) => setTournamentFilter(event.target.value)}
            className="h-11 rounded-full border border-navy-200 bg-white px-4 text-sm text-navy-800 outline-none transition focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          >
            <option value="all">All tournaments</option>
            <option value="general">General / No tournament</option>
            {tournaments.map((tournament) => (
              <option key={tournament.id} value={tournament.id}>{tournament.name}</option>
            ))}
          </select>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search fixture, team or venue"
              className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
            />
          </div>
        </div>
      </div>

      <div className={cn("mt-6 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading schedule…
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-red-700">
            <p className="font-semibold">Could not load matches.</p>
            <p className="mt-1 text-red-600">{error}</p>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={buttonStyles({ size: "sm", className: "mt-4" })}>
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No fixtures found</p>
            <p className="mt-2 text-sm text-slate-500">Try a different filter or add a new schedule entry.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[900px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Fixture / entry</th>
                  <th className="px-3 py-3 font-semibold">Type</th>
                  <th className="px-3 py-3 font-semibold">Tournament</th>
                  <th className="px-3 py-3 font-semibold">Schedule</th>
                  <th className="hidden px-3 py-3 font-semibold xl:table-cell">Location</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  {canManage ? <th className="px-5 py-3 text-right font-semibold">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {visible.map((match, index) => {
                  const teamsLine = match.homeTeamName || match.awayTeamName ? `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}` : null;
                  const subtitle = [match.title?.trim() ? teamsLine : null, match.matchNumber].filter(Boolean).join(" · ") || match.format;
                  return (
                    <tr key={match.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-navy-900">{fixtureTitle(match)}</p>
                        <p className="text-xs text-slate-400">{subtitle}</p>
                        {match.youtubeLiveUrl ? (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600 ring-1 ring-red-100">
                            <Youtube className="h-3 w-3" />
                            YouTube link
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-3.5">
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", entryBadge(match.entryType))}>
                          {entryLabel(match.entryType)}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-slate-600">{tournamentName(match.tournamentId)}</td>
                      <td className="px-3 py-3.5 text-slate-600">{scheduleLabel(match.scheduledAt)}</td>
                      <td className="hidden px-3 py-3.5 text-slate-600 xl:table-cell">{match.location ?? match.venueName ?? "TBA"}</td>
                      <td className="px-3 py-3.5">
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", statusBadge(match.status))}>
                          {titleCase(match.status)}
                        </span>
                      </td>
                      {canManage ? (
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(match)}
                              aria-label={`Edit ${fixtureTitle(match)}`}
                              className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-navy-100 hover:text-navy-900"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDelete(match)}
                              aria-label={`Delete ${fixtureTitle(match)}`}
                              className="grid h-8 w-8 place-items-center rounded-lg text-red-500 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? "Edit Match / Schedule Entry" : "New Match / Schedule Entry"}
        description={editing ? "Update the fixture, timing and notes." : "Add a match, practice or custom schedule entry."}
        onClose={() => setModalOpen(false)}
        size="lg"
      >
        {formError ? (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="mt-title" className={adminLabelClass}>Title / fixture name</label>
            <input
              id="mt-title"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="e.g. League Match / Morning Practice Session…"
              className={adminFieldClass}
            />
            <p className="mt-1.5 text-xs text-slate-500">If left blank, defaults to “Team A vs Team B” or the entry type.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mt-type" className={adminLabelClass}>Type *</label>
              <select id="mt-type" required value={form.entryType} onChange={(event) => update("entryType", event.target.value)} className={adminFieldClass}>
                {entryTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="mt-status" className={adminLabelClass}>Status *</label>
              <select id="mt-status" required value={form.status} onChange={(event) => update("status", event.target.value)} className={adminFieldClass}>
                {statusOptions.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="mt-tournament" className={adminLabelClass}>Tournament</label>
            <select id="mt-tournament" value={form.tournamentId} onChange={(event) => update("tournamentId", event.target.value)} className={adminFieldClass}>
              <option value="">-- General / All Tournaments --</option>
              {tournaments.map((tournament) => <option key={tournament.id} value={tournament.id}>{tournament.name}</option>)}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mt-home" className={adminLabelClass}>Team A (optional)</label>
              <select id="mt-home" value={form.homeTeamId} onChange={(event) => update("homeTeamId", event.target.value)} className={adminFieldClass}>
                <option value="">-- Select Team A --</option>
                {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="mt-away" className={adminLabelClass}>Team B (optional)</label>
              <select id="mt-away" value={form.awayTeamId} onChange={(event) => update("awayTeamId", event.target.value)} className={adminFieldClass}>
                <option value="">-- Select Team B --</option>
                {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="mt-date" className={adminLabelClass}>Date (optional / TBD)</label>
                <button
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, dateTbd: !current.dateTbd, time: current.dateTbd ? current.time : "" }))}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition",
                    form.dateTbd
                      ? "border-flame-200 bg-flame-50 text-flame-600"
                      : "border-navy-200 bg-white text-slate-500 hover:border-navy-300",
                  )}
                >
                  {form.dateTbd ? "TBD set" : "Set as TBD"}
                </button>
              </div>
              <input
                id="mt-date"
                type="date"
                disabled={form.dateTbd}
                value={form.date}
                onChange={(event) => update("date", event.target.value)}
                className={cn(adminFieldClass, form.dateTbd && "cursor-not-allowed bg-slate-50 text-slate-400")}
              />
              <p className="mt-1.5 text-xs text-slate-500">Optional. Enter a date, leave blank, or set as TBD to schedule later.</p>
            </div>
            <div>
              <label htmlFor="mt-time" className={adminLabelClass}>Time (optional)</label>
              <input
                id="mt-time"
                type="time"
                disabled={form.dateTbd}
                value={form.time}
                onChange={(event) => update("time", event.target.value)}
                className={cn(adminFieldClass, form.dateTbd && "cursor-not-allowed bg-slate-50 text-slate-400")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mt-location" className={adminLabelClass}>Venue / location (optional / TBD)</label>
              <input
                id="mt-location"
                value={form.location}
                onChange={(event) => update("location", event.target.value)}
                placeholder="e.g. Kandivali Ground, Mumbai (or TBD)"
                className={adminFieldClass}
              />
              <p className="mt-1.5 text-xs text-slate-500">Optional. Leave blank or type TBD to set location later.</p>
            </div>
            <div>
              <label htmlFor="mt-format" className={adminLabelClass}>Format</label>
              <select id="mt-format" value={form.format} onChange={(event) => update("format", event.target.value)} className={adminFieldClass}>
                {formatOptions.map((format) => <option key={format} value={format}>{format}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="mt-youtube" className={adminLabelClass}>YouTube live link (optional)</label>
            <input
              id="mt-youtube"
              type="url"
              value={form.youtubeLiveUrl}
              onChange={(event) => update("youtubeLiveUrl", event.target.value)}
              placeholder="https://www.youtube.com/live/..."
              className={adminFieldClass}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Public match page par “Watch on YouTube” button dikhega. Sirf YouTube live/replay link paste karein.
            </p>
          </div>

          <div>
            <label htmlFor="mt-description" className={adminLabelClass}>Description / notes for captains</label>
            <textarea
              id="mt-description"
              rows={3}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Any extra details, instructions, or rules for captains…"
              className={adminTextareaClass}
            />
          </div>

          <div className="flex flex-col-reverse items-stretch gap-3 border-t border-navy-100 pt-4 sm:flex-row sm:items-center">
            <button type="submit" disabled={saving} className={buttonStyles({ size: "md", className: "flex-1 py-3" })}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Save Changes" : "Add to Schedule"}
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50 sm:border-0 sm:bg-transparent" })}
            >
              Cancel
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
