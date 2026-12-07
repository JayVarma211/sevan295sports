import { ArrowLeft, Construction } from "lucide-react";
import { Link } from "react-router-dom";

import { adminCardClass } from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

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
        <p className="font-display text-2xl font-bold text-ink">Access restricted</p>
        <p className="mt-2 text-sm text-red-700">This section is available to Super Admin only.</p>
        <Link to="/admin" className={buttonStyles({ variant: "outline", size: "sm", className: "mt-5" })}>
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("mx-auto max-w-2xl p-8 text-center sm:p-12", adminCardClass)}>
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-ink text-accent">
        <Construction className="h-8 w-8" strokeWidth={1.6} />
      </span>
      <span className="mt-5 inline-flex rounded-full border border-line bg-surface px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink">
        Coming in {phase}
      </span>
      <h1 className="mt-4 font-display text-4xl font-bold leading-none text-ink">{title}</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">{description}</p>
      <Link to="/admin" className={buttonStyles({ variant: "outline", size: "sm", className: "mt-7" })}>
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to dashboard
      </Link>
    </div>
  );
}
