import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, ImagePlus, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type Tournament, type TournamentInput, type Venue } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateRange, titleCase } from "@/lib/format";
import { resizeImageFile } from "@/lib/image";
import { cn } from "@/lib/utils";

const statusOptions = ["upcoming", "live", "completed", "archived"] as const;
const formatOptions = ["T20", "T10", "ODI"] as const;
const categoryOptions = [
  { value: "open", label: "Open" },
  { value: "corporate", label: "Corporate" },
] as const;

type TournamentForm = {
  name: string;
  tournamentType: string;
  category: "open" | "corporate";
  imageUrl: string;
  durationLabel: string;
  startDate: string;
  endDate: string;
  format: string;
  status: string;
  venueId: string;
  prizePool: string;
  maxTeams: string;
  ballType: string;
  oversPerMatch: string;
  maxMatchesPerTeam: string;
  allowRepeatedOpponents: boolean;
  groundName: string;
  description: string;
};

const emptyForm: TournamentForm = {
  name: "",
  tournamentType: "",
  category: "open",
  imageUrl: "",
  durationLabel: "",
  startDate: "",
  endDate: "",
  format: "T20",
  status: "upcoming",
  venueId: "",
  prizePool: "",
  maxTeams: "",
  ballType: "Tennis Ball",
  oversPerMatch: "20",
  maxMatchesPerTeam: "0",
  allowRepeatedOpponents: false,
  groundName: "",
  description: "",
};

function statusBadge(status: string) {
  if (status === "live") return "bg-red-50 text-red-600 ring-red-200";
  if (status === "completed") return "bg-emerald-50 text-emerald-600 ring-emerald-200";
  if (status === "archived") return "bg-slate-100 text-slate-500 ring-slate-200";
  return "bg-flame-50 text-flame-700 ring-flame-200";
}

export function AdminTournamentsPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Tournament | null>(null);
  const [form, setForm] = useState<TournamentForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.tournaments(), api.venues()])
      .then(([nextTournaments, nextVenues]) => {
        if (!active) return;
        setTournaments(nextTournaments);
        setVenues(nextVenues);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load tournaments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return tournaments.filter((tournament) => {
      const matchesStatus = statusFilter === "all" || tournament.status === statusFilter;
      const matchesQuery =
        !term ||
        tournament.name.toLowerCase().includes(term) ||
        (tournament.leagueName ?? "").toLowerCase().includes(term) ||
        (tournament.venueCity ?? "").toLowerCase().includes(term);
      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter, tournaments]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (tournament: Tournament) => {
    setEditing(tournament);
    setForm({
      name: tournament.name,
      tournamentType: tournament.tournamentType ?? "",
      category: tournament.category ?? "open",
      imageUrl: tournament.imageUrl ?? "",
      durationLabel: tournament.durationLabel ?? "",
      startDate: tournament.startDate,
      endDate: tournament.endDate,
      format: tournament.format,
      status: tournament.status,
      venueId: tournament.venueId ?? "",
      prizePool: tournament.prizePool ?? "",
      maxTeams: tournament.maxTeams ? String(tournament.maxTeams) : "",
      ballType: tournament.ballType ?? "Tennis Ball",
      oversPerMatch: String(tournament.oversPerMatch ?? 20),
      maxMatchesPerTeam: String(tournament.maxMatchesPerTeam ?? 0),
      allowRepeatedOpponents: tournament.allowRepeatedOpponents ?? false,
      groundName: tournament.groundName ?? "",
      description: tournament.description ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const update = <K extends keyof TournamentForm>(key: K, value: TournamentForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const selectVenue = (id: string) => {
    const venue = venues.find((item) => item.id === id);
    setForm((current) => ({
      ...current,
      venueId: id,
      groundName: current.groundName || (venue ? `${venue.name}, ${venue.city}` : ""),
    }));
  };

  const fileRef = useRef<HTMLInputElement>(null);

  const handleImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file.");
      return;
    }
    try {
      const dataUrl = await resizeImageFile(file, 1200, 0.82);
      update("imageUrl", dataUrl);
      setFormError(null);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Could not process the image.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setFormError(null);

    const payload: TournamentInput = {
      name: form.name.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      format: form.format,
      status: form.status,
      venueId: form.venueId || undefined,
      prizePool: form.prizePool.trim() || undefined,
      maxTeams: form.maxTeams ? Number(form.maxTeams) : undefined,
      description: form.description.trim() || undefined,
      tournamentType: form.tournamentType.trim() || undefined,
      category: form.category,
      imageUrl: form.imageUrl || null,
      durationLabel: form.durationLabel.trim() || undefined,
      ballType: form.ballType,
      oversPerMatch: Number(form.oversPerMatch || 20),
      maxMatchesPerTeam: Number(form.maxMatchesPerTeam || 0),
      allowRepeatedOpponents: form.allowRepeatedOpponents,
      groundName: form.groundName.trim() || undefined,
    };

    try {
      if (editing) {
        await api.updateTournament(token, editing.id, payload);
      } else {
        await api.createTournament(token, payload);
      }
      setModalOpen(false);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to save tournament.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tournament: Tournament) => {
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
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Tournament Management"
        description={`Scheduled/Seeded Tournaments: ${tournaments.length}`}
        actions={
          canManage ? (
            <button type="button" onClick={openCreate} className={buttonStyles({ size: "md", className: "px-5" })}>
              <Plus className="h-4 w-4" />
              Schedule Tournament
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

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["all", ...statusOptions].map((status) => (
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
                {status === "all" ? tournaments.length : tournaments.filter((item) => item.status === status).length}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tournament or city"
            className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          />
        </div>
      </div>

      <div className={cn("mt-6 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading tournaments…
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-red-700">
            <p className="font-semibold">Could not load tournaments.</p>
            <p className="mt-1 text-red-600">{error}</p>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={buttonStyles({ size: "sm", className: "mt-4" })}>
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No tournaments found</p>
            <p className="mt-2 text-sm text-slate-500">Try a different filter or create a new tournament.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[760px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Tournament</th>
                  <th className="px-3 py-3 font-semibold">Category</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">Teams</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">Venue</th>
                  <th className="hidden px-3 py-3 font-semibold lg:table-cell">Prize</th>
                  {canManage ? <th className="px-5 py-3 text-right font-semibold">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {visible.map((tournament, index) => (
                  <tr key={tournament.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {tournament.imageUrl ? (
                          <img src={tournament.imageUrl} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover ring-1 ring-navy-100" />
                        ) : (
                          <span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg bg-navy-50 text-navy-300">
                            <ImagePlus className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-navy-900">{tournament.name}</p>
                          <p className="text-xs text-slate-500">
                            {tournament.tournamentType ? `${tournament.tournamentType} · ` : ""}
                            {tournament.durationLabel ?? formatDateRange(tournament.startDate, tournament.endDate)} · {tournament.format}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1",
                          tournament.category === "corporate"
                            ? "bg-amber-50 text-amber-700 ring-amber-200"
                            : "bg-emerald-50 text-emerald-700 ring-emerald-200",
                        )}
                      >
                        {titleCase(tournament.category ?? "open")}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", statusBadge(tournament.status))}>
                        {titleCase(tournament.status)}
                      </span>
                    </td>
                    <td className="hidden px-3 py-3.5 text-slate-600 md:table-cell">{tournament.maxTeams ?? "—"}</td>
                    <td className="hidden px-3 py-3.5 text-slate-600 md:table-cell">
                      {tournament.venueName ?? "TBA"}
                      {tournament.venueCity ? <span className="block text-xs text-slate-400">{tournament.venueCity}</span> : null}
                    </td>
                    <td className="hidden px-3 py-3.5 text-slate-600 lg:table-cell">{tournament.prizePool ?? "—"}</td>
                    {canManage ? (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(tournament)}
                            aria-label={`Edit ${tournament.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-navy-100 hover:text-navy-900"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(tournament)}
                            aria-label={`Delete ${tournament.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-red-500 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? "Edit Tournament Settings" : "Schedule Tournament"}
        description={editing ? "Update tournament details, duration and playing configuration." : "Set up a new tournament, duration and playing configuration."}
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
            <label htmlFor="tn-name" className={adminLabelClass}>Tournament name</label>
            <input id="tn-name" required value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Summer Cup 2026" className={adminFieldClass} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tn-type" className={adminLabelClass}>Tournament type / edition</label>
              <input id="tn-type" value={form.tournamentType} onChange={(event) => update("tournamentType", event.target.value)} placeholder="e.g. BAPL 3.0 – North Mumbai Edition" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="tn-category" className={adminLabelClass}>Category</label>
              <select id="tn-category" value={form.category} onChange={(event) => update("category", event.target.value as "open" | "corporate")} className={adminFieldClass}>
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-400">Only Open and Corporate categories are shown.</p>
            </div>
          </div>

          <div>
            <label className={adminLabelClass}>Tournament image</label>
            <div className="flex flex-col gap-3 rounded-xl border border-dashed border-navy-200 bg-navy-50/50 p-3 sm:flex-row sm:items-center">
              <div className="relative h-24 w-full overflow-hidden rounded-lg bg-navy-100 sm:w-40">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="Tournament preview" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-navy-300">
                    <ImagePlus className="h-7 w-7" />
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
                <button type="button" onClick={() => fileRef.current?.click()} className={buttonStyles({ variant: "outline", size: "sm", className: "px-4" })}>
                  <ImagePlus className="h-4 w-4" />
                  {form.imageUrl ? "Change image" : "Upload image"}
                </button>
                {form.imageUrl ? (
                  <button type="button" onClick={() => update("imageUrl", "")} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50">
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : null}
                <p className="w-full text-[11px] text-slate-400 sm:w-auto">JPG or PNG. Shown on public tournament cards.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tn-duration" className={adminLabelClass}>Duration date range</label>
              <input id="tn-duration" value={form.durationLabel} onChange={(event) => update("durationLabel", event.target.value)} placeholder="e.g. November 2026 – May 2027" className={adminFieldClass} />
              <p className="mt-1 text-[11px] text-slate-400">Shown on public tournament cards.</p>
            </div>
            <div>
              <label htmlFor="tn-teams" className={adminLabelClass}>Expected team count</label>
              <input id="tn-teams" type="number" min={1} max={256} value={form.maxTeams} onChange={(event) => update("maxTeams", event.target.value)} placeholder="16" className={adminFieldClass} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tn-start" className={adminLabelClass}>Start date</label>
              <input id="tn-start" type="date" required value={form.startDate} onChange={(event) => update("startDate", event.target.value)} className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="tn-end" className={adminLabelClass}>End date</label>
              <input id="tn-end" type="date" required value={form.endDate} onChange={(event) => update("endDate", event.target.value)} className={adminFieldClass} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tn-status" className={adminLabelClass}>Tournament status</label>
              <select id="tn-status" value={form.status} onChange={(event) => update("status", event.target.value)} className={adminFieldClass}>
                {statusOptions.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="tn-ball" className={adminLabelClass}>Ball type</label>
              <select id="tn-ball" value={form.ballType} onChange={(event) => update("ballType", event.target.value)} className={adminFieldClass}>
                {["Tennis Ball", "Leather Ball", "Soft Ball", "Other"].map((ball) => (
                  <option key={ball} value={ball}>{ball}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tn-format" className={adminLabelClass}>Match format</label>
              <select id="tn-format" value={form.format} onChange={(event) => update("format", event.target.value)} className={adminFieldClass}>
                {formatOptions.map((format) => <option key={format} value={format}>{format}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="tn-overs" className={adminLabelClass}>Overs per match</label>
              <input id="tn-overs" type="number" min={1} max={200} value={form.oversPerMatch} onChange={(event) => update("oversPerMatch", event.target.value)} placeholder="20" className={adminFieldClass} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tn-max-matches" className={adminLabelClass}>Max matches per team</label>
              <input id="tn-max-matches" type="number" min={0} max={100} value={form.maxMatchesPerTeam} onChange={(event) => update("maxMatchesPerTeam", event.target.value)} placeholder="0" className={adminFieldClass} />
              <p className="mt-1 text-[11px] text-slate-400">0 = unlimited</p>
            </div>
            <div>
              <label htmlFor="tn-prize" className={adminLabelClass}>Prize pool</label>
              <input id="tn-prize" value={form.prizePool} onChange={(event) => update("prizePool", event.target.value)} placeholder="₹1,00,000" className={adminFieldClass} />
            </div>
          </div>

          <div>
            <label htmlFor="tn-ground" className={adminLabelClass}>Venue / Ground name</label>
            <input id="tn-ground" value={form.groundName} onChange={(event) => update("groundName", event.target.value)} placeholder="e.g. Wankhede Stadium, Mumbai" className={adminFieldClass} />
          </div>

          <div>
            <label htmlFor="tn-venue" className={adminLabelClass}>Registered venue (optional)</label>
            <select id="tn-venue" value={form.venueId} onChange={(event) => selectVenue(event.target.value)} className={adminFieldClass}>
              <option value="">Venue TBA</option>
              {venues.map((venue) => <option key={venue.id} value={venue.id}>{venue.name} · {venue.city}</option>)}
            </select>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-navy-100 bg-navy-50 p-3.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.allowRepeatedOpponents}
              onChange={(event) => update("allowRepeatedOpponents", event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-navy-300 text-flame-500 focus:ring-flame-400"
            />
            <span>
              <span className="block font-semibold text-navy-900">Allow repeated opponents</span>
              <span className="mt-0.5 block text-[11px] text-slate-500">Same two teams can be scheduled to play each other more than once.</span>
            </span>
          </label>

          <div>
            <label htmlFor="tn-description" className={adminLabelClass}>Description</label>
            <textarea id="tn-description" rows={3} value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Short description for the tournament page…" className={adminTextareaClass} />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-navy-100 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={buttonStyles({ size: "md" })}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Update Tournament" : "Schedule Tournament"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
