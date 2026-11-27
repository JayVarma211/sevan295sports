import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Pencil, Plus, Trash2, Wallet } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type FeeInput, type Team, type Tournament, type TournamentFee } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusOptions = ["pending", "paid", "waived"] as const;

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

type FeeForm = {
  tournamentId: string;
  teamId: string;
  amount: string;
  status: string;
  dueDate: string;
  notes: string;
};

const emptyForm: FeeForm = { tournamentId: "", teamId: "", amount: "", status: "pending", dueDate: "", notes: "" };

function statusBadge(status: string) {
  if (status === "paid") return "bg-emerald-50 text-emerald-600 ring-emerald-200";
  if (status === "waived") return "bg-slate-100 text-slate-500 ring-slate-200";
  return "bg-amber-50 text-amber-700 ring-amber-200";
}

export function AdminFeesPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [fees, setFees] = useState<TournamentFee[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TournamentFee | null>(null);
  const [form, setForm] = useState<FeeForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    setError(null);
    Promise.all([api.fees(token), api.tournaments(), api.teams()])
      .then(([nextFees, nextTournaments, nextTeams]) => {
        if (!active) return;
        setFees(nextFees);
        setTournaments(nextTournaments);
        setTeams(nextTeams);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load fees.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey, token]);

  const tournamentName = (id: string) => tournaments.find((item) => item.id === id)?.name ?? "—";
  const teamName = (id: string | null) => (id ? teams.find((item) => item.id === id)?.name ?? "—" : "—");

  const visible = useMemo(
    () => fees.filter((fee) => statusFilter === "all" || fee.status === statusFilter),
    [fees, statusFilter],
  );

  const totals = useMemo(() => {
    const total = fees.reduce((sum, fee) => sum + fee.amount, 0);
    const paid = fees.filter((fee) => fee.status === "paid").reduce((sum, fee) => sum + fee.amount, 0);
    return { total, paid, pending: total - paid };
  }, [fees]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, tournamentId: tournaments[0]?.id ?? "" });
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (fee: TournamentFee) => {
    setEditing(fee);
    setForm({
      tournamentId: fee.tournamentId,
      teamId: fee.teamId ?? "",
      amount: String(fee.amount),
      status: fee.status,
      dueDate: fee.dueDate ?? "",
      notes: fee.notes ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const update = (key: keyof FeeForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setFormError(null);

    const payload: FeeInput = {
      tournamentId: form.tournamentId,
      teamId: form.teamId || undefined,
      amount: Number(form.amount || 0),
      currency: "INR",
      status: form.status,
      dueDate: form.dueDate || undefined,
      notes: form.notes.trim() || undefined,
      paidAt: form.status === "paid" ? new Date().toISOString() : undefined,
    };

    try {
      if (editing) await api.updateFee(token, editing.id, payload);
      else await api.createFee(token, payload);
      setModalOpen(false);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to save fee record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (fee: TournamentFee) => {
    if (!token) return;
    if (!window.confirm(`Delete fee record for "${tournamentName(fee.tournamentId)}"?`)) return;
    setActionError(null);
    try {
      await api.deleteFee(token, fee.id);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to delete fee record.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Tournament Fees"
        description="Track entry fees, payment status and pending collections."
        actions={
          canManage ? (
            <button type="button" onClick={openCreate} className={buttonStyles({ size: "md", className: "px-5" })}>
              <Plus className="h-4 w-4" />
              Add fee record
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

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total billed", value: totals.total, tone: "bg-flame-50 text-flame-600 ring-flame-200" },
          { label: "Collected", value: totals.paid, tone: "bg-emerald-50 text-emerald-600 ring-emerald-200" },
          { label: "Pending", value: totals.pending, tone: "bg-amber-50 text-amber-600 ring-amber-200" },
        ].map((item) => (
          <div key={item.label} className={cn(adminCardClass, "p-5")}>
            <span className={cn("grid h-10 w-10 place-items-center rounded-xl ring-1", item.tone)}>
              <Wallet className="h-5 w-5" />
            </span>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">{item.label}</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">{money(item.value)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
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
              {status === "all" ? fees.length : fees.filter((fee) => fee.status === status).length}
            </span>
          </button>
        ))}
      </div>

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading fees…
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-red-700">
            <p className="font-semibold">Could not load fees.</p>
            <p className="mt-1 text-red-600">{error}</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No fee records</p>
            <p className="mt-2 text-sm text-slate-500">Add a fee record to start tracking collections.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[760px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Tournament</th>
                  <th className="px-3 py-3 font-semibold">Team</th>
                  <th className="px-3 py-3 font-semibold">Amount</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">Due</th>
                  {canManage ? <th className="px-5 py-3 text-right font-semibold">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {visible.map((fee, index) => (
                  <tr key={fee.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="px-5 py-3.5 font-semibold text-navy-900">{tournamentName(fee.tournamentId)}</td>
                    <td className="px-3 py-3.5 text-slate-600">{teamName(fee.teamId)}</td>
                    <td className="px-3 py-3.5 font-semibold text-navy-900">{money(fee.amount)}</td>
                    <td className="px-3 py-3.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", statusBadge(fee.status))}>
                        {titleCase(fee.status)}
                      </span>
                    </td>
                    <td className="hidden px-3 py-3.5 text-slate-600 md:table-cell">{fee.dueDate ?? "—"}</td>
                    {canManage ? (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button type="button" onClick={() => openEdit(fee)} aria-label="Edit fee" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-navy-100 hover:text-navy-900">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => void handleDelete(fee)} aria-label="Delete fee" className="grid h-8 w-8 place-items-center rounded-lg text-red-500 transition hover:bg-red-50 hover:text-red-600">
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
        title={editing ? "Edit fee record" : "Add fee record"}
        description="Track tournament fees and payment status."
        onClose={() => setModalOpen(false)}
      >
        {formError ? (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="fee-tournament" className={adminLabelClass}>Tournament</label>
            <select id="fee-tournament" required value={form.tournamentId} onChange={(event) => update("tournamentId", event.target.value)} className={adminFieldClass}>
              <option value="">Select tournament</option>
              {tournaments.map((tournament) => <option key={tournament.id} value={tournament.id}>{tournament.name}</option>)}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fee-team" className={adminLabelClass}>Team</label>
              <select id="fee-team" value={form.teamId} onChange={(event) => update("teamId", event.target.value)} className={adminFieldClass}>
                <option value="">No team</option>
                {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="fee-amount" className={adminLabelClass}>Amount (INR)</label>
              <input id="fee-amount" type="number" min={0} required value={form.amount} onChange={(event) => update("amount", event.target.value)} placeholder="5000" className={adminFieldClass} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fee-status" className={adminLabelClass}>Status</label>
              <select id="fee-status" value={form.status} onChange={(event) => update("status", event.target.value)} className={adminFieldClass}>
                {statusOptions.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="fee-due" className={adminLabelClass}>Due date</label>
              <input id="fee-due" type="date" value={form.dueDate} onChange={(event) => update("dueDate", event.target.value)} className={adminFieldClass} />
            </div>
          </div>

          <div>
            <label htmlFor="fee-notes" className={adminLabelClass}>Notes</label>
            <textarea id="fee-notes" rows={2} value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Payment reference / notes" className={adminTextareaClass} />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-navy-100 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={buttonStyles({ size: "md" })}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Save changes" : "Add record"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
