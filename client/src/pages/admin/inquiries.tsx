import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Eye, Loader2, Mail, Phone, Search } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminFilterTabClass,
  adminLabelClass,
  adminSearchClass,
  adminTableHeadClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type ContactInquiry } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusOptions = ["new", "read", "resolved"] as const;

function statusBadge(status: string) {
  if (status === "resolved") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === "read") return "bg-sky-50 text-sky-700 ring-sky-200";
  return "bg-accent/25 text-ink ring-accent/50";
}

export function AdminInquiriesPage() {
  const { token } = useAuth();
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<ContactInquiry | null>(null);
  const [nextStatus, setNextStatus] = useState("new");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    setError(null);
    api
      .contactInquiries(token)
      .then((rows) => {
        if (active) setInquiries(rows);
      })
      .catch(() => {
        if (active) setInquiries([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      const matchesStatus = statusFilter === "all" || inquiry.status === statusFilter;
      const matchesQuery =
        !term ||
        inquiry.name.toLowerCase().includes(term) ||
        inquiry.email.toLowerCase().includes(term) ||
        (inquiry.subject ?? "").toLowerCase().includes(term);
      return matchesStatus && matchesQuery;
    });
  }, [inquiries, query, statusFilter]);

  const openInquiry = (inquiry: ContactInquiry) => {
    setSelected(inquiry);
    setNextStatus(inquiry.status);
  };

  const saveStatus = async () => {
    if (!token || !selected) return;
    setSaving(true);
    try {
      const updated = await api.updateInquiryStatus(token, selected.id, nextStatus);
      setInquiries((rows) => rows.map((row) => (row.id === updated.id ? updated : row)));
      setSelected(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update inquiry.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        eyebrow="Content"
        title="Contact Inquiries"
        description="Review contact form submissions and follow up with users and partners."
      />

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["all", ...statusOptions].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={adminFilterTabClass(statusFilter === status)}
            >
              {status === "all" ? "All" : titleCase(status)}
              <span
                className={cn(
                  "ml-2 text-[11px] tabular-nums",
                  statusFilter === status ? "text-white/65" : "text-ink-soft",
                )}
              >
                {status === "all" ? inquiries.length : inquiries.filter((row) => row.status === status).length}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or subject"
            className={adminSearchClass}
          />
        </div>
      </div>

      <div className={cn("mt-6 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-ink-soft">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
            Loading inquiries…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-ink">No inquiries found</p>
            <p className="mt-2 text-sm text-ink-soft">New contact form submissions will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[760px]">
              <thead className={adminTableHeadClass}>
                <tr>
                  <th className="px-5 py-3 font-semibold">From</th>
                  <th className="px-3 py-3 font-semibold">Subject</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">Received</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">View</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((inquiry, index) => (
                  <tr
                    key={inquiry.id}
                    className={cn(index > 0 && "border-t border-line", "transition-colors hover:bg-surface/60")}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{inquiry.name}</p>
                      <p className="text-xs text-ink-soft">{inquiry.email}</p>
                    </td>
                    <td className="px-3 py-3.5 text-ink-soft">{inquiry.subject ?? "General enquiry"}</td>
                    <td className="hidden px-3 py-3.5 text-ink-soft tabular-nums md:table-cell">
                      {formatDateTime(inquiry.createdAt)}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={cn(
                          "rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1",
                          statusBadge(inquiry.status),
                        )}
                      >
                        {titleCase(inquiry.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openInquiry(inquiry)}
                        aria-label={`View inquiry from ${inquiry.name}`}
                        className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={Boolean(selected)}
        title="Contact inquiry"
        description={selected ? `Received ${formatDateTime(selected.createdAt)}` : ""}
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-surface p-4">
              <p className="text-base font-semibold text-ink">{selected.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                <Mail className="h-3.5 w-3.5" />
                {selected.email}
              </p>
              {selected.phone ? (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                  <Phone className="h-3.5 w-3.5" />
                  {selected.phone}
                </p>
              ) : null}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Subject</p>
              <p className="mt-1 text-sm text-ink">{selected.subject ?? "General enquiry"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Message</p>
              <p className="mt-1 whitespace-pre-wrap rounded-xl border border-line bg-surface p-4 text-sm leading-relaxed text-ink">
                {selected.message}
              </p>
            </div>
            <div>
              <label htmlFor="inq-status" className={adminLabelClass}>
                Status
              </label>
              <select
                id="inq-status"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value)}
                className={adminFieldClass}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {titleCase(status)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => void saveStatus()}
                disabled={saving}
                className={buttonStyles({ size: "md" })}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save status
              </button>
            </div>
          </div>
        ) : null}
      </AdminModal>
    </div>
  );
}
