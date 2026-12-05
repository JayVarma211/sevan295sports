import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, Phone, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AuthSuccessOverlay } from "@/components/animations/auth-success-overlay";
import { AuthShell } from "@/components/auth/auth-shell";
import { buttonStyles } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 w-full rounded-xl border border-navy-200 bg-white pl-10 pr-11 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100";

type PublicRole = "player" | "team_manager" | "fan";

const roles: { value: PublicRole; label: string; description: string }[] = [
  { value: "player", label: "Player", description: "Build your profile and track your stats." },
  { value: "team_manager", label: "Team manager", description: "Manage a squad and enter tournaments." },
  { value: "fan", label: "Fan", description: "Follow tournaments, teams and live matches." },
];

function passwordScore(password: string): number {
  const checks = [
    password.length >= 8,
    password.length >= 12,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  return Math.min(4, checks.filter(Boolean).length);
}

const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"];

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<PublicRole>("player");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [transition, setTransition] = useState<{ name: string } | null>(null);

  const score = passwordScore(password);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!terms) {
      setError("Please accept the Terms & Conditions to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const newUser = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        role,
      });
      setTransition({ name: newUser.name });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Create account"
      title="Join ACTICOS"
      subtitle="Register as a player, team manager or fan. One account covers tournaments, teams and live matches."
      footer={
        <p>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-flame-600 hover:text-flame-700">
            Sign in
          </Link>
        </p>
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
          <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold text-navy-800">
            Full name
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="fullName"
              required
              minLength={2}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              autoComplete="name"
              className={fieldClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-navy-800">
              Email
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
            <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold text-navy-800">
              Phone
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+91 98765 43210"
                autoComplete="tel"
                className={fieldClass}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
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
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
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
            {password ? (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      className={cn(
                        "h-1 flex-1 rounded-full",
                        index < score
                          ? score >= 3
                            ? "bg-emerald-500"
                            : score === 2
                              ? "bg-amber-400"
                              : "bg-red-400"
                          : "bg-navy-100",
                      )}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{strengthLabels[score]}</p>
              </div>
            ) : null}
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-semibold text-navy-800">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
                className={fieldClass}
              />
            </div>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-navy-800">I am joining as</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {roles.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRole(option.value)}
                className={cn(
                  "rounded-xl border px-3 py-3 text-left transition",
                  role === option.value
                    ? "border-flame-400 bg-flame-50 ring-1 ring-flame-300"
                    : "border-navy-200 bg-white hover:border-navy-300",
                )}
              >
                <span className={cn("block text-sm font-semibold", role === option.value ? "text-flame-800" : "text-navy-900")}>
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">{option.description}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            checked={terms}
            onChange={(event) => setTerms(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-navy-300 text-flame-500 focus:ring-flame-400"
          />
          I agree to the Terms &amp; Conditions and Privacy Policy.
        </label>

        <button
          type="submit"
          disabled={submitting}
          className={buttonStyles({ size: "md", className: "w-full justify-center" })}
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Creating account…" : "Create account"}
          {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </form>

      {transition ? (
        <AuthSuccessOverlay
          name={transition.name}
          mode="register"
          onComplete={() => navigate("/dashboard", { replace: true })}
        />
      ) : null}
    </AuthShell>
  );
}
