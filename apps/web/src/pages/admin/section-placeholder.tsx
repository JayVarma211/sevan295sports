import { ArrowLeft, Construction } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "@/lib/auth";

export function AdminSectionPlaceholder({
  title,
  description,
  phase = "Phase 2",
  superAdminOnly = false,
}: {
  title: string;
  description: string;
  phase?: string;
  superAdminOnly?: boolean;
}) {
  const { isSuperAdmin } = useAuth();

  if (superAdminOnly && !isSuperAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-display text-2xl font-bold text-navy-900">Access restricted</p>
        <p className="mt-2 text-sm text-red-700">This section is available to Super Admin only.</p>
        <Link to="/admin" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-flame-600 transition hover:text-flame-700">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-navy-100 bg-white p-8 text-center shadow-[0_12px_30px_-24px_rgba(13,27,58,0.4)] sm:p-12">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-flame-50 text-flame-600 ring-1 ring-flame-200">
        <Construction className="h-8 w-8" strokeWidth={1.6} />
      </span>
      <span className="mt-5 inline-flex rounded-full border border-flame-200 bg-flame-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-flame-700">
        Coming in {phase}
      </span>
      <h1 className="mt-4 font-display text-4xl font-bold leading-none text-navy-900">{title}</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600">{description}</p>
      <Link
        to="/admin"
        className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-4 py-2 text-xs font-semibold text-navy-800 transition hover:border-flame-300 hover:bg-navy-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to dashboard
      </Link>
    </div>
  );
}
