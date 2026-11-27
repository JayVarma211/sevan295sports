import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, Download, Loader2, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type Player, type PlayerInput, type Team } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import { resizeImageFile } from "@/lib/image";
import { cn } from "@/lib/utils";

const playingStyles = [
  { value: "batter", label: "Batsman" },
  { value: "bowler", label: "Bowler" },
  { value: "all_rounder", label: "All-rounder" },
  { value: "wicketkeeper", label: "Wicketkeeper" },
];

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const sleeveTypes = ["Full Sleeve", "Half Sleeve", "Sleeveless"];
const tshirtSizes = ["S (36)", "M (40)", "L (44)", "XL (48)", "XXL (52)"];
const trackPantSizes = ["S (30)", "M (32)", "L (34)", "XL (36)", "XXL (38)"];

const styleLabel = (role: string) => playingStyles.find((style) => style.value === role)?.label ?? role;

type PlayerForm = {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  bloodGroup: string;
  instagram: string;
  role: string;
  teamId: string;
  jerseyNumber: string;
  jerseyName: string;
  sleeveType: string;
  tshirtSize: string;
  trackPantSize: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  mcaRegistered: boolean;
  photoUrl: string;
};

const emptyForm: PlayerForm = {
  name: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  bloodGroup: "",
  instagram: "",
  role: "batter",
  teamId: "",
  jerseyNumber: "",
  jerseyName: "",
  sleeveType: "",
  tshirtSize: "",
  trackPantSize: "",
  emergencyContactName: "",
  emergencyContactNumber: "",
  mcaRegistered: false,
  photoUrl: "",
};

function roleBadge(role: string) {
  if (role === "bowler") return "bg-sky-50 text-sky-700 ring-sky-200";
  if (role === "all_rounder") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (role === "wicketkeeper") return "bg-violet-50 text-violet-700 ring-violet-200";
  return "bg-flame-50 text-flame-700 ring-flame-200";
}

function csvCell(value: string | number | boolean | null | undefined | string) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export function AdminPlayersPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"registered" | "captains">("registered");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Player | null>(null);
  const [form, setForm] = useState<PlayerForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.players(), api.teams()])
      .then(([nextPlayers, nextTeams]) => {
        if (!active) return;
        setPlayers(nextPlayers);
        setTeams(nextTeams);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load players.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const captainNames = useMemo(
    () => new Set(teams.map((team) => team.captainName?.trim().toLowerCase()).filter(Boolean) as string[]),
    [teams],
  );
  const isCaptain = (player: Player) => captainNames.has(player.name.trim().toLowerCase());
  const captains = useMemo(() => players.filter((player) => captainNames.has(player.name.trim().toLowerCase())), [captainNames, players]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const base = tab === "captains" ? captains : players;
    if (!term) return base;
    return base.filter(
      (player) =>
        player.name.toLowerCase().includes(term) ||
        (player.email ?? "").toLowerCase().includes(term) ||
        (player.phone ?? "").toLowerCase().includes(term) ||
        (player.teamName ?? "").toLowerCase().includes(term),
    );
  }, [captains, players, query, tab]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (player: Player) => {
    setEditing(player);
    setForm({
      name: player.name,
      email: player.email ?? "",
      phone: player.phone ?? "",
      dateOfBirth: player.dateOfBirth ?? "",
      bloodGroup: player.bloodGroup ?? "",
      instagram: player.instagram ?? "",
      role: player.role,
      teamId: player.teamId ?? "",
      jerseyNumber: player.jerseyNumber ?? "",
      jerseyName: player.jerseyName ?? "",
      sleeveType: player.sleeveType ?? "",
      tshirtSize: player.tshirtSize ?? "",
      trackPantSize: player.trackPantSize ?? "",
      emergencyContactName: player.emergencyContactName ?? "",
      emergencyContactNumber: player.emergencyContactNumber ?? "",
      mcaRegistered: player.mcaRegistered ?? false,
      photoUrl: player.photoUrl ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const update = <K extends keyof PlayerForm>(key: K, value: PlayerForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handlePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file.");
      return;
    }
    try {
      const dataUrl = await resizeImageFile(file, 400);
      setForm((current) => ({ ...current, photoUrl: dataUrl }));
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

    const clean = (value: string) => (value.trim() ? value.trim() : undefined);
    const payload: PlayerInput = {
      name: form.name.trim(),
      role: form.role,
      teamId: form.teamId,
      email: clean(form.email),
      phone: clean(form.phone),
      dateOfBirth: clean(form.dateOfBirth),
      bloodGroup: clean(form.bloodGroup),
      instagram: clean(form.instagram),
      jerseyNumber: clean(form.jerseyNumber),
      jerseyName: clean(form.jerseyName),
      sleeveType: clean(form.sleeveType),
      tshirtSize: clean(form.tshirtSize),
      trackPantSize: clean(form.trackPantSize),
      emergencyContactName: clean(form.emergencyContactName),
      emergencyContactNumber: clean(form.emergencyContactNumber),
      mcaRegistered: form.mcaRegistered,
      photoUrl: form.photoUrl,
    };

    try {
      if (editing) await api.updatePlayer(token, editing.id, payload);
      else await api.createPlayer(token, payload);
      setModalOpen(false);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to save player.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (player: Player) => {
    if (!token) return;
    if (!window.confirm(`Delete player "${player.name}"?`)) return;
    setActionError(null);
    try {
      await api.deletePlayer(token, player.id);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to delete player.");
    }
  };

  const exportExcel = () => {
    const rows = [
      [
        "Full Name",
        "Email",
        "CricHeroes Regis No.",
        "Date of Birth",
        "Blood Group",
        "Instagram",
        "Team",
        "Playing Style",
        "Jersey Number",
        "Name on Jersey",
        "Sleeve Type",
        "T-Shirt Size",
        "Track Pant Size",
        "Emergency Contact Name",
        "Emergency Contact Number",
        "MCA Registered Player",
        "Captain",
      ],
      ...visible.map((player) => [
        player.name,
        player.email ?? "",
        player.phone ?? "",
        player.dateOfBirth ?? "",
        player.bloodGroup ?? "",
        player.instagram ?? "",
        player.teamName ?? "",
        styleLabel(player.role),
        player.jerseyNumber ?? "",
        player.jerseyName ?? "",
        player.sleeveType ?? "",
        player.tshirtSize ?? "",
        player.trackPantSize ?? "",
        player.emergencyContactName ?? "",
        player.emergencyContactNumber ?? "",
        player.mcaRegistered ? "Yes" : "No",
        isCaptain(player) ? "Yes" : "No",
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "acticos-players.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Players Management"
        description="Manage registered players, captains, and tournament participation."
        actions={
          <>
            <button
              type="button"
              onClick={exportExcel}
              className={buttonStyles({
                variant: "ghost",
                size: "md",
                className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50",
              })}
            >
              <Download className="h-4 w-4" />
              Download Excel
            </button>
            {canManage ? (
              <button type="button" onClick={openCreate} className={buttonStyles({ size: "md", className: "px-5" })}>
                <Plus className="h-4 w-4" />
                Add Player
              </button>
            ) : null}
          </>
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
          {([
            ["registered", "Registered Players", players.length],
            ["captains", "Team Captains", captains.length],
          ] as const).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                tab === key ? "bg-navy-900 text-white shadow-sm" : "bg-white text-navy-600 ring-1 ring-navy-100 hover:bg-navy-50",
              )}
            >
              {label}
              <span className={cn("ml-2 text-[11px]", tab === key ? "text-white/60" : "text-slate-400")}>{count}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or team"
            className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          />
        </div>
      </div>

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading players…
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-red-700">
            <p className="font-semibold">Could not load players.</p>
            <p className="mt-1 text-red-600">{error}</p>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={buttonStyles({ size: "sm", className: "mt-4" })}>
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No players found</p>
            <p className="mt-2 text-sm text-slate-500">Try a different search or add a new player.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[820px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Player</th>
                  <th className="px-3 py-3 font-semibold">Team</th>
                  <th className="px-3 py-3 font-semibold">Playing style</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">Jersey</th>
                  <th className="hidden px-3 py-3 font-semibold lg:table-cell">CricHeroes No.</th>
                  <th className="px-3 py-3 font-semibold">MCA</th>
                  {canManage ? <th className="px-5 py-3 text-right font-semibold">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {visible.map((player, index) => (
                  <tr key={player.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {player.photoUrl ? (
                          <img src={player.photoUrl} alt={player.name} className="h-9 w-9 shrink-0 rounded-full object-cover" />
                        ) : (
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-100 text-[11px] font-bold text-navy-700">
                            {initials(player.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-semibold text-navy-900">
                            {player.name}
                            {isCaptain(player) ? (
                              <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 ring-1 ring-amber-200">
                                Captain
                              </span>
                            ) : null}
                          </p>
                          <p className="truncate text-xs text-slate-400">{player.email ?? "No email"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">{player.teamName ?? "—"}</td>
                    <td className="px-3 py-3.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", roleBadge(player.role))}>
                        {styleLabel(player.role)}
                      </span>
                    </td>
                    <td className="hidden px-3 py-3.5 text-slate-600 md:table-cell">{player.jerseyNumber ?? "—"}</td>
                    <td className="hidden px-3 py-3.5 text-slate-600 lg:table-cell">{player.phone ?? "—"}</td>
                    <td className="px-3 py-3.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider", player.mcaRegistered ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500")}>
                        {player.mcaRegistered ? "Yes" : "No"}
                      </span>
                    </td>
                    {canManage ? (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button type="button" onClick={() => openEdit(player)} aria-label={`Edit ${player.name}`} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-navy-100 hover:text-navy-900">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => void handleDelete(player)} aria-label={`Delete ${player.name}`} className="grid h-8 w-8 place-items-center rounded-lg text-red-500 transition hover:bg-red-50 hover:text-red-600">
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
        title={editing ? "Edit Player" : "Add Player"}
        description={editing ? "Update player details, kit preferences and tournament participation." : "Register a new player with contact and kit details."}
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pl-name" className={adminLabelClass}>Full name</label>
              <input id="pl-name" required value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Player name" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-email" className={adminLabelClass}>Email</label>
              <input id="pl-email" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="player@example.com" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-phone" className={adminLabelClass}>CricHeroes Regis. No.</label>
              <input id="pl-phone" type="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="7045878466" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-dob" className={adminLabelClass}>Date of birth</label>
              <input id="pl-dob" type="date" value={form.dateOfBirth} onChange={(event) => update("dateOfBirth", event.target.value)} className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-blood" className={adminLabelClass}>Blood group</label>
              <select id="pl-blood" value={form.bloodGroup} onChange={(event) => update("bloodGroup", event.target.value)} className={adminFieldClass}>
                <option value="">Select blood group</option>
                {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pl-instagram" className={adminLabelClass}>Instagram ID</label>
              <input id="pl-instagram" value={form.instagram} onChange={(event) => update("instagram", event.target.value)} placeholder="@username" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-team" className={adminLabelClass}>Team</label>
              <select id="pl-team" value={form.teamId} onChange={(event) => update("teamId", event.target.value)} className={adminFieldClass}>
                <option value="">Select Team</option>
                {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pl-role" className={adminLabelClass}>Playing style</label>
              <select id="pl-role" value={form.role} onChange={(event) => update("role", event.target.value)} className={adminFieldClass}>
                {playingStyles.map((style) => <option key={style.value} value={style.value}>{style.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pl-jersey" className={adminLabelClass}>Jersey number</label>
              <input id="pl-jersey" value={form.jerseyNumber} onChange={(event) => update("jerseyNumber", event.target.value)} placeholder="45" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-jersey-name" className={adminLabelClass}>Name on jersey</label>
              <input id="pl-jersey-name" value={form.jerseyName} onChange={(event) => update("jerseyName", event.target.value)} placeholder="Name on jersey" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-sleeve" className={adminLabelClass}>Sleeve type</label>
              <select id="pl-sleeve" value={form.sleeveType} onChange={(event) => update("sleeveType", event.target.value)} className={adminFieldClass}>
                <option value="">Select sleeve type</option>
                {sleeveTypes.map((sleeve) => <option key={sleeve} value={sleeve}>{sleeve}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pl-tshirt" className={adminLabelClass}>T-shirt size</label>
              <select id="pl-tshirt" value={form.tshirtSize} onChange={(event) => update("tshirtSize", event.target.value)} className={adminFieldClass}>
                <option value="">Select t-shirt size</option>
                {tshirtSizes.map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pl-track" className={adminLabelClass}>Track pant size</label>
              <select id="pl-track" value={form.trackPantSize} onChange={(event) => update("trackPantSize", event.target.value)} className={adminFieldClass}>
                <option value="">Select track pant size</option>
                {trackPantSizes.map((size) => <option key={size} value={size}>{size}</option>)}
                {form.trackPantSize && !trackPantSizes.includes(form.trackPantSize) ? (
                  <option value={form.trackPantSize}>{form.trackPantSize}</option>
                ) : null}
              </select>
            </div>
            <div>
              <label htmlFor="pl-emergency-name" className={adminLabelClass}>Emergency contact name</label>
              <input id="pl-emergency-name" value={form.emergencyContactName} onChange={(event) => update("emergencyContactName", event.target.value)} placeholder="Contact name" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-emergency-number" className={adminLabelClass}>Emergency contact number</label>
              <input id="pl-emergency-number" type="tel" value={form.emergencyContactNumber} onChange={(event) => update("emergencyContactNumber", event.target.value)} placeholder="9836856786" className={adminFieldClass} />
            </div>
            <div>
              <label htmlFor="pl-mca" className={adminLabelClass}>MCA registered player?</label>
              <select
                id="pl-mca"
                value={form.mcaRegistered ? "yes" : "no"}
                onChange={(event) => update("mcaRegistered", event.target.value === "yes")}
                className={adminFieldClass}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-navy-100 bg-[#f7f9fe] p-4">
            <p className={adminLabelClass}>Player photo</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              {form.photoUrl ? (
                <img src={form.photoUrl} alt={form.name || "Player"} className="h-16 w-16 rounded-xl object-cover ring-1 ring-navy-200" />
              ) : (
                <span className="grid h-16 w-16 place-items-center rounded-xl bg-navy-100 font-display text-lg font-bold text-navy-700">
                  {initials(form.name || "P")}
                </span>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
                <button type="button" onClick={() => fileRef.current?.click()} className={buttonStyles({ variant: "ghost", size: "sm", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
                  <Upload className="h-3.5 w-3.5" />
                  Choose File
                </button>
                {form.photoUrl ? (
                  <button type="button" onClick={() => update("photoUrl", "")} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">No file chosen</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-navy-100 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={buttonStyles({ size: "md" })}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Update Player" : "Add Player"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
