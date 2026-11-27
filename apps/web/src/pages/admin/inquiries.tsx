import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Eye, Loader2, Mail, Phone, Search } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type ContactInquiry } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusOptions = ["new", "read", "resolved"] as const;

function statusBadge(status: string) {
  if (status === "resolved") return "bg-emerald-50 text-emerald-600 ring-emerald-200";
  if (status === "read") return "bg-sky-50 text-sky-600 ring-sky-200";
  return "bg-flame-50 text-flame-700 ring-flame-200";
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
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load inquiries.");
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
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                statusFilter === status
                  ? "bg-navy-900 text-white shadow-sm"
                  : "bg-white text-navy-600 ring-1 ring-navy-100 hover:bg-navy-50",
              )}
            >
              {status === "all" ? "All" : titleCase(status)}
              <span className={cn("ml-2 text-[11px]", statusFilter === status ? "text-white/60" : "text-slate-400")}>
                {status === "all" ? inquiries.length : inquiries.filter((row) => row.status === status).length}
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
            placeholder="Search name, email or subject"
            className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          />
        </div>
      </div>

      <div className={cn("mt-6 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading inquiries…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No inquiries found</p>
            <p className="mt-2 text-sm text-slate-500">New contact form submissions will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[760px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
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
                  <tr key={inquiry.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{inquiry.name}</p>
                      <p className="text-xs text-slate-500">{inquiry.email}</p>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">{inquiry.subject ?? "General enquiry"}</td>
                    <td className="hidden px-3 py-3.5 text-slate-500 md:table-cell">{formatDateTime(inquiry.createdAt)}</td>
                    <td className="px-3 py-3.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", statusBadge(inquiry.status))}>
                        {titleCase(inquiry.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button type="button" onClick={() => openInquiry(inquiry)} aria-label={`View inquiry from ${inquiry.name}`} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-navy-100 hover:text-navy-900">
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
            <div className="rounded-xl border border-navy-100 bg-[#f7f9fe] p-4">
              <p className="text-base font-semibold text-navy-900">{selected.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                {selected.email}
              </p>
              {selected.phone ? (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Phone className="h-3.5 w-3.5" />
                  {selected.phone}
                </p>
              ) : null}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</p>
              <p className="mt-1 text-sm text-navy-900">{selected.subject ?? "General enquiry"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Message</p>
              <p className="mt-1 whitespace-pre-wrap rounded-xl bg-[#f7f9fe] p-4 text-sm leading-relaxed text-slate-700">{selected.message}</p>
            </div>
            <div>
              <label htmlFor="inq-status" className={adminLabelClass}>Status</label>
              <select id="inq-status" value={nextStatus} onChange={(event) => setNextStatus(event.target.value)} className={adminFieldClass}>
                {statusOptions.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-navy-100 pt-4">
              <button type="button" onClick={() => setSelected(null)} className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
                Close
              </button>
              <button type="button" onClick={() => void saveStatus()} disabled={saving} className={buttonStyles({ size: "md" })}>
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
