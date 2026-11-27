import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, Crown, Loader2, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
} from "@/components/admin/admin-ui";
import { TeamCrest } from "@/components/home/team-crest";
import { buttonStyles } from "@/components/ui/button";
import { api, type Player, type Team, type TeamInput, type TeamJoinRequest, type Tournament } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { resizeSquareImageFile } from "@/lib/image";
import { cn } from "@/lib/utils";

const styleLabels: Record<string, string> = {
  batter: "Batsman",
  bowler: "Bowler",
  all_rounder: "All-Rounder",
  wicketkeeper: "Wicketkeeper",
};

const styleLabel = (role: string) => styleLabels[role] ?? role;

function autoShortName(name: string) {
  const words = name.replace(/[^a-zA-Z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return words.map((word) => word[0]).join("").toUpperCase().slice(0, 6);
  const single = (words[0] ?? "TM").replace(/[^a-zA-Z0-9]/g, "");
  return single.slice(0, 3).padEnd(2, "X").toUpperCase();
}

type TeamForm = {
  name: string;
  shortName: string;
  city: string;
  logoUrl: string;
  tournamentId: string;
  captainName: string;
  maxPlayers: string;
  wins: string;
  losses: string;
};

const emptyForm: TeamForm = {
  name: "",
  shortName: "",
  city: "",
  logoUrl: "",
  tournamentId: "",
  captainName: "",
  maxPlayers: "16",
  wins: "0",
  losses: "0",
};

export function AdminTeamsPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [joinRequests, setJoinRequests] = useState<TeamJoinRequest[]>([]);
  const [requestActionId, setRequestActionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Team | null>(null);
  const [form, setForm] = useState<TeamForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.teams(), api.players(), api.tournaments()])
      .then(([nextTeams, nextPlayers, nextTournaments]) => {
        if (!active) return;
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        setTournaments(nextTournaments);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load teams.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canManage, reloadKey, token]);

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
  }, [teams, query]);

  const squadCount = (teamId: string) => players.filter((player) => player.teamId === teamId).length;
  const captainPlayer = useMemo(
    () => players.find((player) => form.captainName && player.name.toLowerCase() === form.captainName.toLowerCase()),
    [form.captainName, players],
  );

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (team: Team) => {
    setEditing(team);
    setForm({
      name: team.name,
      shortName: team.shortName,
      city: team.city,
      logoUrl: team.logoUrl ?? "",
      tournamentId: team.tournamentId ?? "",
      captainName: team.captainName ?? "",
      maxPlayers: String(team.maxPlayers ?? 16),
      wins: String(team.wins ?? 0),
      losses: String(team.losses ?? 0),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const update = <K extends keyof TeamForm>(key: K, value: TeamForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleLogo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file.");
      return;
    }
    try {
      const dataUrl = await resizeSquareImageFile(file, 360);
      update("logoUrl", dataUrl);
      setFormError(null);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Could not process the logo.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setFormError(null);

    const payload: TeamInput = {
      name: form.name.trim(),
      shortName: form.shortName.trim() || autoShortName(form.name),
      city: form.city.trim(),
      captainName: form.captainName.trim() || null,
      logoUrl: form.logoUrl || null,
      tournamentId: form.tournamentId || null,
      maxPlayers: Number(form.maxPlayers) || 16,
      wins: Number(form.wins) || 0,
      losses: Number(form.losses) || 0,
    };

    try {
      if (editing) await api.updateTeam(token, editing.id, payload);
      else await api.createTeam(token, payload);
      setModalOpen(false);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to save team.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (team: Team) => {
    if (!token) return;
    if (!window.confirm(`Delete team "${team.name}"?`)) return;
    setActionError(null);
    try {
      await api.deleteTeam(token, team.id);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to delete team.");
    }
  };

  const resolveJoinRequest = async (request: TeamJoinRequest, status: "approved" | "rejected") => {
    if (!token) return;
    setActionError(null);
    setRequestActionId(request.id);
    try {
      await api.resolveTeamJoinRequest(token, request.id, status);
      setJoinRequests((rows) => rows.filter((row) => row.id !== request.id));
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to update the join request.");
    } finally {
      setRequestActionId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Teams Management"
        description="Manage team profiles, tournament assignments, captains and squad records."
        actions={
          canManage ? (
            <button type="button" onClick={openCreate} className={buttonStyles({ size: "md", className: "px-5" })}>
              <Plus className="h-4 w-4" />
              New team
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

      {canManage && joinRequests.length > 0 ? (
        <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">Team join requests</h2>
              <p className="mt-1 text-xs text-amber-800">Approve a player to add them to the team squad.</p>
            </div>
            <span className="w-fit rounded-full bg-amber-200 px-2.5 py-1 text-xs font-bold text-amber-900">{joinRequests.length} pending</span>
          </div>
          <div className="mt-4 space-y-2">
            {joinRequests.map((request) => (
              <div key={request.id} className="flex flex-col gap-3 rounded-xl bg-white p-4 ring-1 ring-amber-200/60 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">{request.playerName ?? "Player"} → {request.teamName ?? "Team"}</p>
                  <p className="text-xs text-slate-500">{request.playerEmail ?? request.userEmail ?? ""}</p>
                  <p className="mt-1 text-xs text-slate-600">{request.message || "No message provided."}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button type="button" disabled={requestActionId === request.id} onClick={() => void resolveJoinRequest(request, "approved")} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60">
                    {requestActionId === request.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    Approve
                  </button>
                  <button type="button" disabled={requestActionId === request.id} onClick={() => void resolveJoinRequest(request, "rejected")} className="h-9 rounded-full border border-red-200 bg-white px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-navy-900">{teams.length}</span> teams registered
        </p>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search team, city, tournament or captain"
            className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          />
        </div>
      </div>

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading teams…
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-red-700">
            <p className="font-semibold">Could not load teams.</p>
            <p className="mt-1 text-red-600">{error}</p>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={buttonStyles({ size: "sm", className: "mt-4" })}>
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No teams found</p>
            <p className="mt-2 text-sm text-slate-500">Try a different search or add a new team.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[860px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Team</th>
                  <th className="px-3 py-3 font-semibold">City</th>
                  <th className="px-3 py-3 font-semibold">Assigned tournament</th>
                  <th className="px-3 py-3 font-semibold">Captain</th>
                  <th className="hidden px-3 py-3 font-semibold lg:table-cell">Squad</th>
                  <th className="hidden px-3 py-3 font-semibold lg:table-cell">Record</th>
                  {canManage ? <th className="px-5 py-3 text-right font-semibold">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {visible.map((team, index) => (
                  <tr key={team.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {team.logoUrl ? (
                          <img src={team.logoUrl} alt={`${team.name} logo`} className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-navy-100" />
                        ) : (
                          <TeamCrest name={team.name} short={team.shortName} tone={index % 2 === 0 ? "gold" : "navy"} className="h-10 w-9 shrink-0" />
                        )}
                        <div>
                          <p className="font-semibold text-navy-900">{team.name}</p>
                          <p className="text-xs text-slate-400">{team.shortName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">{team.city}</td>
                    <td className="px-3 py-3.5 text-slate-600">{team.tournamentName ?? "Not assigned"}</td>
                    <td className="px-3 py-3.5">
                      {team.captainName ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-700">
                          <Crown className="h-3.5 w-3.5 text-flame-500" />
                          {team.captainName}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="hidden px-3 py-3.5 text-slate-600 lg:table-cell">
                      {squadCount(team.id)}/{team.maxPlayers}
                    </td>
                    <td className="hidden px-3 py-3.5 text-slate-600 lg:table-cell">
                      {team.wins}W · {team.losses}L
                    </td>
                    {canManage ? (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(team)}
                            aria-label={`Edit ${team.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-navy-100 hover:text-navy-900"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(team)}
                            aria-label={`Delete ${team.name}`}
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
        title={editing ? "Edit Team" : "Create Team"}
        description={editing ? "Manage team identity, tournament assignment and captain." : "Add a new team, assign a tournament and set the captain."}
        onClose={() => setModalOpen(false)}
        size="lg"
      >
        {formError ? (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </div>
        ) : null}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <p className={adminLabelClass}>Team logo</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-navy-50 ring-1 ring-navy-100">
                {form.logoUrl ? (
                  <img src={form.logoUrl} alt="Team logo" className="h-full w-full object-cover" />
                ) : (
                  <TeamCrest name={form.name || "Team"} short={form.shortName || autoShortName(form.name || "Team")} className="h-14 w-12" />
                )}
              </div>
              <div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleLogo} className="hidden" />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className={buttonStyles({ variant: "ghost", size: "sm", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Choose Logo
                  </button>
                  {form.logoUrl ? (
                    <button
                      type="button"
                      onClick={() => update("logoUrl", "")}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  ) : null}
                </div>
                <p className="mt-2 text-xs text-slate-500">Upload a square team logo image.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tm-name" className={adminLabelClass}>Team name</label>
              <input id="tm-name" required value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Invictus Cricket Club XI" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="tm-city" className={adminLabelClass}>City</label>
              <input id="tm-city" required value={form.city} onChange={(event) => update("city", event.target.value)} placeholder="e.g. Mumbai" className={adminFieldClass} />
            </div>
          </div>

          <div>
            <label htmlFor="tm-tournament" className={adminLabelClass}>Assigned tournament</label>
            <select id="tm-tournament" value={form.tournamentId} onChange={(event) => update("tournamentId", event.target.value)} className={adminFieldClass}>
              <option value="">Select tournament</option>
              {tournaments.map((tournament) => (
                <option key={tournament.id} value={tournament.id}>{tournament.name}</option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-navy-100 bg-[#f7f9fe] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={cn(adminLabelClass, "mb-0 inline-flex items-center gap-1.5 text-[11px]")}>
                <Crown className="h-3.5 w-3.5 text-flame-500" />
                Assign team captain
              </span>
              {editing?.captainName ? (
                <span className="text-[10px] font-bold uppercase tracking-wider text-flame-600">Active: {editing.captainName}</span>
              ) : null}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <select
                id="tm-captain-player"
                value={captainPlayer?.id ?? ""}
                onChange={(event) => {
                  const player = players.find((item) => item.id === event.target.value);
                  update("captainName", player?.name ?? "");
                }}
                className={adminFieldClass}
              >
                <option value="">Select registered player</option>
                {players.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.name} ({styleLabel(player.role)})
                  </option>
                ))}
              </select>
              <input
                id="tm-captain-name"
                value={form.captainName}
                onChange={(event) => update("captainName", event.target.value)}
                placeholder="Captain name"
                className={adminFieldClass}
              />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Selecting a registered player sets them as team captain and updates captain access on their dashboard. The previous captain is replaced.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tm-max" className={adminLabelClass}>Max players</label>
              <input id="tm-max" type="number" min={1} max={100} required value={form.maxPlayers} onChange={(event) => update("maxPlayers", event.target.value)} className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="tm-wins" className={adminLabelClass}>Wins</label>
              <input id="tm-wins" type="number" min={0} max={1000} required value={form.wins} onChange={(event) => update("wins", event.target.value)} className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="tm-losses" className={adminLabelClass}>Losses</label>
              <input id="tm-losses" type="number" min={0} max={1000} required value={form.losses} onChange={(event) => update("losses", event.target.value)} className={adminFieldClass} />
            </div>
          </div>

          <div className="flex flex-col-reverse items-stretch gap-3 border-t border-navy-100 pt-4 sm:flex-row sm:items-center">
            <button type="submit" disabled={saving} className={buttonStyles({ size: "md", className: "flex-1 py-3" })}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Update Team" : "Create Team"}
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
