import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, Search, ShieldCheck } from "lucide-react";

import { AdminPageHeader, adminCardClass } from "@/components/admin/admin-ui";
import { api, type AuditLog } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AdminAuditPage() {
  const { token, isSuperAdmin } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    if (!token || !isSuperAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    api
      .auditLogs(token, 200)
      .then((rows) => {
        if (active) setLogs(rows);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load audit logs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isSuperAdmin, token]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return logs;
    return logs.filter(
      (log) =>
        log.action.toLowerCase().includes(term) ||
        log.entityType.toLowerCase().includes(term) ||
        (log.userName ?? "").toLowerCase().includes(term) ||
        (log.details ?? "").toLowerCase().includes(term),
    );
  }, [logs, query]);

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-display text-2xl font-bold text-navy-900">Access restricted</p>
        <p className="mt-2 text-sm text-red-700">Audit Logs are available to Super Admin only.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Audit Logs"
        description="Review administrative and scoring changes across the platform."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-700">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Read-only
          </span>
        }
      />

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-navy-900">{logs.length}</span> recent entries
        </p>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search action, entity or user"
            className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          />
        </div>
      </div>

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading audit logs…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No audit entries</p>
            <p className="mt-2 text-sm text-slate-500">Admin and scoring actions will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[800px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Time</th>
                  <th className="px-3 py-3 font-semibold">User</th>
                  <th className="px-3 py-3 font-semibold">Action</th>
                  <th className="px-3 py-3 font-semibold">Entity</th>
                  <th className="hidden px-5 py-3 font-semibold lg:table-cell">Details</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((log, index) => (
                  <tr key={log.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">{formatDateTime(log.createdAt)}</td>
                    <td className="px-3 py-3.5 text-slate-700">{log.userName ?? "System"}</td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-full bg-flame-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-flame-700">
                        {titleCase(log.action)}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">
                      {titleCase(log.entityType)}
                      {log.entityId ? <span className="block text-[11px] text-slate-400">{log.entityId}</span> : null}
                    </td>
                    <td className="hidden max-w-[320px] truncate px-5 py-3.5 text-xs text-slate-500 lg:table-cell">{log.details ?? "—"}</td>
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
