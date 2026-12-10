import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Pencil, Plus, Trash2, Wallet } from "lucide-react";

import {
  AdminDateInput,
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminFilterTabClass,
  adminLabelClass,
  adminTableHeadClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { adminButtonStyles as buttonStyles } from "@/components/admin/admin-ui";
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

function statusTone(status: string) {
  if (status === "paid") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "waived") return "border-line bg-surface text-ink-soft";
  return "border-amber-200 bg-amber-50 text-amber-800";
}

export function AdminFeesPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [fees, setFees] = useState<TournamentFee[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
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
    Promise.all([api.fees(token).catch(() => []), api.tournaments().catch(() => []), api.teams().catch(() => [])])
      .then(([nextFees, nextTournaments, nextTeams]) => {
        if (!active) return;
        setFees(nextFees);
        setTournaments(nextTournaments);
        setTeams(nextTeams);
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
    <div className="mx-auto w-full max-w-[1480px]">
      <AdminPageHeader
        title="Tournament Fees"
        description="Track entry fees, payment status and pending collections."
        actions={
          canManage ? (
            <button type="button" onClick={openCreate} className={buttonStyles({ size: "md" })}>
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

      <div className={cn("mt-6 grid sm:grid-cols-3", adminCardClass)}>
        {[
          { label: "Total billed", value: totals.total, iconClass: "bg-ink text-accent" },
          { label: "Collected", value: totals.paid, iconClass: "bg-emerald-600 text-white" },
          { label: "Pending", value: totals.pending, iconClass: "bg-amber-500 text-white" },
        ].map((item) => (
          <div key={item.label} className="p-5">
            <div className="flex items-center gap-2.5">
              <span className={cn("grid h-8 w-8 place-items-center rounded-lg", item.iconClass)}>
                <Wallet className="h-4 w-4" />
              </span>
              <p className="text-xs font-medium text-ink-soft">{item.label}</p>
            </div>
            <p className="tabular-nums mt-3 font-display text-2xl font-semibold text-ink">{money(item.value)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {["all", ...statusOptions].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={adminFilterTabClass(statusFilter === status)}
          >
            {status === "all" ? "All" : titleCase(status)}
            <span className={cn("ml-2 tabular-nums text-[11px]", statusFilter === status ? "text-white/65" : "text-ink-soft")}>
              {status === "all" ? fees.length : fees.filter((fee) => fee.status === status).length}
            </span>
          </button>
        ))}
      </div>

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-ink-soft">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
            Loading fees…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-xl font-bold text-ink">No fee records</p>
            <p className="mt-1.5 text-sm text-ink-soft">Add a fee record to start tracking collections.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[760px]">
              <thead className={adminTableHeadClass}>
                <tr>
                  <th className="px-5 py-3.5">Tournament</th>
                  <th className="px-3 py-3.5">Team</th>
                  <th className="px-3 py-3.5">Amount</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="hidden px-3 py-3.5 md:table-cell">Due</th>
                  {canManage ? <th className="px-5 py-3.5 text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {visible.map((fee) => (
                  <tr key={fee.id} className="transition-colors hover:bg-surface/65">
                    <td className="px-5 py-3.5 font-semibold text-ink">{tournamentName(fee.tournamentId)}</td>
                    <td className="px-3 py-3.5 text-ink-soft">{teamName(fee.teamId)}</td>
                    <td className="tabular-nums px-3 py-3.5 font-semibold text-ink">{money(fee.amount)}</td>
                    <td className="px-3 py-3.5">
                      <span className={cn("rounded-md border px-2.5 py-1 text-[11px] font-semibold", statusTone(fee.status))}>
                        {titleCase(fee.status)}
                      </span>
                    </td>
                    <td className="tabular-nums hidden px-3 py-3.5 text-ink-soft md:table-cell">{fee.dueDate ?? "—"}</td>
                    {canManage ? (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button type="button" onClick={() => openEdit(fee)} aria-label="Edit fee" className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft transition hover:bg-surface-strong hover:text-ink">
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
              <AdminDateInput id="fee-due" value={form.dueDate} onChange={(value) => update("dueDate", value)} ariaLabel="Due date" placeholder="Select due date" />
            </div>
          </div>

          <div>
            <label htmlFor="fee-notes" className={adminLabelClass}>Notes</label>
            <textarea id="fee-notes" rows={2} value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Payment reference / notes" className={adminTextareaClass} />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={buttonStyles({ variant: "outline", size: "md" })}>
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
