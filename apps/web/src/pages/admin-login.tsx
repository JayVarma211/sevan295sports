import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, ShieldCheck, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { AuthSuccessOverlay } from "@/components/animations/auth-success-overlay";
import { AuthShell } from "@/components/auth/auth-shell";
import { buttonStyles } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { isStaffRole } from "@/lib/format";

const fieldClass =
  "h-11 w-full rounded-xl border border-navy-200 bg-white pl-10 pr-11 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100";

export function AdminLoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [transition, setTransition] = useState<{ name: string; destination: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(adminId.trim(), password, remember);
      if (!user.roles.some(isStaffRole)) {
        logout();
        setError("This account does not have admin access. Please use the user login instead.");
        return;
      }
      setTransition({ name: user.name, destination: from ?? "/admin" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Admin access"
      title="Admin login"
      subtitle="Secure entry point for tournament admins, scorers and operations staff."
      footer={
        <div className="space-y-2">
          <p>
            Not staff?{" "}
            <Link to="/login" className="font-semibold text-flame-600 hover:text-flame-700">
              User login
            </Link>
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            All admin actions are recorded in the audit log.
          </p>
          <p>
            <Link to="/" className="text-xs font-medium text-slate-500 transition hover:text-navy-800">
              ← Back to website
            </Link>
          </p>
        </div>
      }
    >
      {error ? (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="adminId" className="mb-1.5 block text-xs font-semibold text-navy-800">
            Admin ID or email
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="adminId"
              required
              value={adminId}
              onChange={(event) => setAdminId(event.target.value)}
              placeholder="admin@seven295sports.com"
              autoComplete="username"
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="adminPassword" className="mb-1.5 block text-xs font-semibold text-navy-800">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="adminPassword"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter admin password"
              autoComplete="current-password"
              className={fieldClass}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-navy-50 hover:text-navy-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs">
          <label className="inline-flex items-center gap-2 text-slate-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded border-navy-300 text-flame-500 focus:ring-flame-400"
            />
            Keep me signed in
          </label>
          <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={buttonStyles({ size: "md", className: "w-full justify-center" })}
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Verifying…" : "Enter dashboard"}
          {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </form>

      <div className="mt-5 rounded-xl border border-navy-100 bg-[#f7f9fe] p-4 text-xs text-slate-600">
        <p className="font-semibold text-navy-800">Need staff access?</p>
        <p className="mt-1 leading-relaxed">
          Admin accounts are provisioned by the platform owner.{" "}
          <Link to="/contact" className="font-semibold text-flame-600 hover:text-flame-700">
            Contact us
          </Link>{" "}
          for access.
        </p>
      </div>

      {transition ? (
        <AuthSuccessOverlay
          name={transition.name}
          mode="admin"
          onComplete={() => navigate(transition.destination, { replace: true })}
        />
      ) : null}
    </AuthShell>
  );
}
