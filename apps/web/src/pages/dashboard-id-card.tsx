import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Pencil, Printer } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type ProfileResponse } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, initials, roleLabel } from "@/lib/format";

function CodePattern({ seed }: { seed: string }) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  const cells = Array.from({ length: 81 }, (_, index) => {
    const value = (hash >> (index % 24)) ^ (index * 2654435761);
    if (index < 9 || index % 9 === 0 || index >= 72 || index % 9 === 8) return true;
    return (value & 3) !== 0;
  });

  return (
    <div className="grid h-20 w-20 grid-cols-9 gap-[2px] rounded-lg bg-white p-1.5" aria-hidden>
      {cells.map((on, index) => (
        <span key={index} className={on ? "rounded-[1px] bg-navy-950" : "rounded-[1px] bg-white"} />
      ))}
    </div>
  );
}

export function DashboardIdCardPage() {
  const { user, token } = useAuth();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    api
      .profile(token)
      .then((next) => {
        if (active) setData(next);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load your ID card.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (!user) return null;

  const profile = data?.profile ?? null;
  const displayName = data?.user.name ?? user.name;
  const avatarUrl = data?.user.avatarUrl ?? user.avatarUrl ?? "";
  const playerInitials = profile?.playerInitials || initials(displayName);
  const memberId = `ACS-${user.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
  const incomplete = !profile?.playingStyle || !profile?.jerseyNumber || !profile?.playerInitials;

  return (
    <>
      <PageHero
        eyebrow="User dashboard"
        title="My ID Card"
        description="Your official ACTICOS player ID — print it, save it, or show it at the venue."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "My Dashboard", to: "/dashboard" }, { label: "My ID Card" }]}
      />
      <DashboardNav />

      <section className="bg-[#f3f6fc] py-10 lg:py-14">
        <Container className="max-w-4xl">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl bg-white p-16 text-sm text-slate-500 ring-1 ring-navy-950/5">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
              Loading your ID card…
            </div>
          ) : error ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          ) : (
            <>
              {incomplete ? (
                <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                  <p>Add your playing style, initials and jersey number to complete your ID card.</p>
                  <Link to="/dashboard/profile" className={buttonStyles({ size: "sm", className: "shrink-0" })}>
                    Complete profile
                  </Link>
                </div>
              ) : null}

              <div className="flex justify-center">
                <div
                  id="id-card-print"
                  className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#071228] via-[#0c1e44] to-[#122550] p-5 text-white shadow-[0_30px_80px_-40px_rgba(8,18,42,0.9)] ring-1 ring-white/10 sm:p-7"
                >
                  <div className="pointer-events-none absolute inset-0" aria-hidden>
                    <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-flame-500/20 blur-3xl" />
                    <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl" />
                    <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0.6px,transparent_1px)] [background-size:18px_18px]" />
                    <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-flame-400 via-flame-500 to-amber-400" />
                  </div>

                  <div className="relative">
                    <div className="flex items-start justify-between gap-3">
                      <Logo className="h-12" />
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-flame-300">Player ID</p>
                        <p className="mt-1 font-display text-lg font-bold leading-none">Season 2026</p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                      <div className="relative">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt={displayName} className="h-28 w-24 rounded-2xl object-cover ring-2 ring-white/15" />
                        ) : (
                          <span className="grid h-28 w-24 place-items-center rounded-2xl bg-gradient-to-br from-flame-500 to-flame-700 font-display text-4xl font-extrabold text-white shadow-lg">
                            {initials(displayName)}
                          </span>
                        )}
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-flame-500 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
                          {roleLabel(user.roles[0] ?? "player")}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Member</p>
                        <h2 className="mt-1 truncate font-display text-3xl font-extrabold uppercase leading-none sm:text-4xl">
                          {displayName}
                        </h2>
                        <p className="mt-2 font-display text-lg font-bold tracking-[0.18em] text-flame-300">{playerInitials}</p>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/65">
                          <span>{profile?.playingStyle || "Playing style —"}</span>
                          {profile?.jerseyNumber ? <span>Jersey #{profile.jerseyNumber}</span> : null}
                          {profile?.bloodGroup ? <span>Blood {profile.bloodGroup}</span> : null}
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <CodePattern seed={memberId} />
                        <p className="font-mono text-[10px] tracking-[0.12em] text-white/55">{memberId}</p>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-4">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">Member ID</p>
                        <p className="mt-1 font-semibold text-white/85">{memberId}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">Date of birth</p>
                        <p className="mt-1 font-semibold text-white/85">{profile?.dateOfBirth ? formatDate(profile.dateOfBirth) : "—"}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">Jersey name</p>
                        <p className="mt-1 truncate font-semibold text-white/85">{profile?.jerseyName || "—"}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">Blood group</p>
                        <p className="mt-1 font-semibold text-white/85">{profile?.bloodGroup || "—"}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 rounded-xl bg-white/[0.06] px-3 py-2.5 text-[10px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
                      <span>
                        Emergency: {profile?.emergencyContactName || "—"} · {profile?.emergencyContactNumber || "—"}
                      </span>
                      <span className="font-semibold uppercase tracking-[0.18em] text-white/40">ACTICOS Sports and Events &amp; Entertainment</span>
                    </div>

                    <div className="mt-3 flex gap-[2px] opacity-50" aria-hidden>
                      {Array.from({ length: 64 }, (_, index) => (
                        <span key={index} className={index % 3 === 0 ? "h-4 w-[2px] bg-white/70" : "h-4 w-[1px] bg-white/30"} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={() => window.print()} className={buttonStyles({ size: "md" })}>
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </button>
                <Link
                  to="/dashboard/profile"
                  className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}
                >
                  <Pencil className="h-4 w-4" />
                  Edit profile
                </Link>
                <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600">
                  <ArrowLeft className="h-4 w-4" />
                  Back to dashboard
                </Link>
              </div>
            </>
          )}
        </Container>
      </section>
    </>
  );
}
