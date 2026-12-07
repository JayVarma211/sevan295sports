import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, ShieldCheck } from "lucide-react";

import {
  AdminPageHeader,
  adminCardClass,
  adminSearchClass,
  adminTableHeadClass,
} from "@/components/admin/admin-ui";
import { api, type AuditLog } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AdminAuditPage() {
  const { token, isSuperAdmin } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    if (!token || !isSuperAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .auditLogs(token, 200)
      .then((rows) => {
        if (active) setLogs(rows);
      })
      .catch(() => {
        if (active) setLogs([]);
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
        <p className="font-display text-2xl font-bold text-ink">Access restricted</p>
        <p className="mt-2 text-sm text-red-700">Audit Logs are available to Super Admin only.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        eyebrow="System"
        title="Audit Logs"
        description="Review administrative and scoring changes across the platform."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Read-only
          </span>
        }
      />

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm text-ink-soft tabular-nums">
          <span className="font-semibold text-ink">{logs.length}</span> recent entries
        </p>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search action, entity or user"
            className={adminSearchClass}
          />
        </div>
      </div>

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-ink-soft">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
            Loading audit logs…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-ink">No audit entries</p>
            <p className="mt-2 text-sm text-ink-soft">Admin and scoring actions will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[800px]">
              <thead className={adminTableHeadClass}>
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
                  <tr
                    key={log.id}
                    className={cn(index > 0 && "border-t border-line", "transition-colors hover:bg-surface/60")}
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-ink-soft tabular-nums">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-3 py-3.5 text-ink">{log.userName ?? "System"}</td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-md bg-accent/25 px-2.5 py-1 text-[11px] font-semibold text-ink ring-1 ring-accent/50">
                        {titleCase(log.action)}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-ink-soft">
                      {titleCase(log.entityType)}
                      {log.entityId ? <span className="block text-[11px] text-ink-soft/75">{log.entityId}</span> : null}
                    </td>
                    <td className="hidden max-w-[320px] truncate px-5 py-3.5 text-xs text-ink-soft lg:table-cell">
                      {log.details ?? "—"}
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
