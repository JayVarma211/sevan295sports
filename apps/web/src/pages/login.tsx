import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { AuthSuccessOverlay } from "@/components/animations/auth-success-overlay";
import { AuthShell } from "@/components/auth/auth-shell";
import { buttonStyles } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { isStaffRole } from "@/lib/format";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 w-full rounded-xl border border-navy-200 bg-white pl-10 pr-11 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100";

const demoAccounts = [
  { label: "Player / Fan", email: "user@seven295sports.com", password: "demo1234" },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [transition, setTransition] = useState<{ name: string; destination: string; mode: "user" | "admin" } | null>(
    null,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password, remember);
      const staff = user.roles.some(isStaffRole);
      setTransition({
        name: user.name,
        destination: from ?? (staff ? "/admin" : "/dashboard"),
        mode: staff ? "admin" : "user",
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="User login"
      title="Welcome back"
      subtitle="Sign in to follow matches, manage your team and track your tournament stats."
      footer={
        <div className="space-y-2">
          <p>
            New to ACTICOS?{" "}
            <Link to="/register" className="font-semibold text-flame-600 hover:text-flame-700">
              Create an account
            </Link>
          </p>
          <p>
            Staff member?{" "}
            <Link to="/admin/login" className="font-semibold text-navy-700 hover:text-navy-900">
              Admin login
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
          <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-navy-800">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-navy-800">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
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
            Remember me
          </label>
          <Link to="/contact" className="font-semibold text-navy-600 hover:text-flame-600">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={buttonStyles({ size: "md", className: "w-full justify-center" })}
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Signing in…" : "Sign in"}
          {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </form>

      <div className="mt-5 rounded-xl border border-navy-100 bg-[#f7f9fe] p-3 text-xs text-slate-600">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-navy-800">Demo player account</p>
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Click to fill</span>
        </div>
        <div className="mt-2 space-y-1.5">
          {demoAccounts.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setPassword(account.password);
                setError(null);
              }}
              className="flex w-full items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-left ring-1 ring-navy-100 transition hover:ring-flame-300"
            >
              <span className="font-semibold text-navy-800">{account.label}</span>
              <span className="min-w-0 flex-1 truncate text-center text-[11px] text-slate-400">{account.email}</span>
              <span className={cn("rounded-full bg-flame-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-flame-700")}>
                Fill
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-slate-400">
          Staff accounts open the admin dashboard automatically. Use the admin login for staff access.
        </p>
      </div>

      {transition ? (
        <AuthSuccessOverlay
          name={transition.name}
          mode={transition.mode}
          onComplete={() => navigate(transition.destination, { replace: true })}
        />
      ) : null}
    </AuthShell>
  );
}
