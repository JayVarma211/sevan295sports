import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, Loader2, X } from "lucide-react";

import { AdminPageHeader, adminCardClass } from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type TournamentRegistration } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const filters = ["all", "pending", "approved", "rejected"] as const;

function statusBadge(status: string) {
  if (status === "approved") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === "rejected") return "bg-red-50 text-red-700 ring-red-200";
  return "bg-amber-50 text-amber-700 ring-amber-200";
}

export function AdminRegistrationsPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState<TournamentRegistration[]>([]);
  const [filter, setFilter] = useState<(typeof filters)[number]>("pending");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    setError(null);
    api
      .tournamentRegistrations(token)
      .then((data) => {
        if (active) setRows(data);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load registrations.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, reloadKey]);

  const visible = useMemo(
    () => rows.filter((row) => filter === "all" || row.status === filter),
    [filter, rows],
  );

  const resolve = async (row: TournamentRegistration, status: "approved" | "rejected") => {
    if (!token) return;
    setActionId(row.id);
    setError(null);
    try {
      const updated = await api.resolveTournamentRegistration(token, row.tournamentId, row.id, { status });
      setRows((items) => items.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update registration.");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Tournament Registrations"
        description="Approve or reject team registration requests submitted from the public tournament pages."
      />

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="font-semibold underline">
            Retry
          </button>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition",
              filter === item ? "bg-navy-900 text-white shadow-sm" : "bg-white text-navy-600 ring-1 ring-navy-100 hover:bg-navy-50",
            )}
          >
            {titleCase(item)}
            <span className={cn("ml-2 text-[11px]", filter === item ? "text-white/60" : "text-slate-400")}>
              {item === "all" ? rows.length : rows.filter((row) => row.status === item).length}
            </span>
          </button>
        ))}
      </div>

      <div className={cn("mt-6 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading registrations…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No registrations found</p>
            <p className="mt-2 text-sm text-slate-500">Team registration requests will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[900px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Team</th>
                  <th className="px-3 py-3 font-semibold">Tournament</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">Requested by</th>
                  <th className="hidden px-3 py-3 font-semibold lg:table-cell">Requested</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row, index) => (
                  <tr key={row.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy-900">{row.teamName}</p>
                      {row.message ? <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">{row.message}</p> : null}
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-medium text-navy-800">{row.tournamentName}</p>
                      <p className="text-xs text-slate-500">/{row.tournamentSlug}</p>
                    </td>
                    <td className="hidden px-3 py-4 md:table-cell">
                      <p className="text-navy-800">{row.userName}</p>
                      <p className="text-xs text-slate-500">{row.userEmail}</p>
                    </td>
                    <td className="hidden px-3 py-4 text-slate-500 lg:table-cell">{formatDateTime(row.requestedAt)}</td>
                    <td className="px-3 py-4">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", statusBadge(row.status))}>
                        {titleCase(row.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {row.status === "pending" ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => resolve(row, "approved")}
                            disabled={actionId === row.id}
                            className={buttonStyles({ size: "sm", className: "bg-emerald-600 px-3 hover:bg-emerald-700" })}
                          >
                            {actionId === row.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => resolve(row, "rejected")}
                            disabled={actionId === row.id}
                            className={buttonStyles({ variant: "ghost", size: "sm", className: "border border-red-200 bg-white px-3 text-red-600 hover:bg-red-50" })}
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <p className="text-right text-xs text-slate-400">{row.resolvedAt ? formatDateTime(row.resolvedAt) : "Resolved"}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
