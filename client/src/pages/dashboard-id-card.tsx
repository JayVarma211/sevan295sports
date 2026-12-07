import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AlertCircle, ArrowLeft, Pencil, Printer } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SkeletonBlock } from "@/components/ui/states";
import { api, type ProfileResponse } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { digitalIdUrl, memberIdFromUserId } from "@/lib/digital-id";
import { formatDate, initials, roleLabel } from "@/lib/format";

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
  const memberId = memberIdFromUserId(user.id);
  const qrValue = digitalIdUrl(user.id);
  const isPlayer = data?.status.isPlayer ?? false;
  const incomplete = isPlayer && (!profile?.playingStyle || !profile?.jerseyNumber || !profile?.playerInitials);

  return (
    <>
      <PageHero
        eyebrow="User dashboard"
        title="My ID Card"
        description="Your official ACTICOS digital member pass — print it, save as PDF, or scan the QR at match check-in."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "My Dashboard", to: "/dashboard" }, { label: "My ID Card" }]}
      />
      <DashboardNav />

      <section className="bg-surface py-12 lg:py-16">
        <Container className="max-w-4xl">
          {loading ? (
            <SkeletonBlock className="h-80" />
          ) : error ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          ) : (
            <>
              {incomplete ? (
                <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-ink/15 bg-accent/25 p-4 text-sm text-ink sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-medium">Add your playing style, initials and jersey number to complete your ID card.</p>
                  <Link to="/dashboard/profile" className={buttonStyles({ size: "sm", className: "shrink-0" })}>
                    Complete profile
                  </Link>
                </div>
              ) : null}

              <div className="flex justify-center">
                <div
                  id="id-card-print"
                  className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-ink p-6 text-white sm:p-8"
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-accent" aria-hidden />

                  <div className="relative">
                    <div className="flex items-start justify-between gap-3">
                      <Logo variant="light" className="h-11" />
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Official Digital ID</p>
                        <p className="mt-1 font-display text-lg font-bold leading-none text-white">Season 2026</p>
                      </div>
                    </div>

                    <div className="mt-7 grid gap-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                      <div className="relative w-fit">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={displayName}
                            className="h-28 w-24 rounded-xl border border-white/15 object-cover"
                          />
                        ) : (
                          <span className="grid h-28 w-24 place-items-center rounded-xl bg-accent font-display text-4xl font-extrabold text-ink">
                            {initials(displayName)}
                          </span>
                        )}
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink">
                          {roleLabel(user.roles[0] ?? "player")}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">Member</p>
                        <h2 className="mt-1 truncate font-display text-3xl font-extrabold uppercase leading-none text-white sm:text-4xl">
                          {displayName}
                        </h2>
                        <p className="mt-2 font-display text-lg font-bold tracking-[0.18em] text-accent">{playerInitials}</p>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/70">
                          <span>{profile?.playingStyle || "Playing style —"}</span>
                          {profile?.jerseyNumber ? <span>Jersey #{profile.jerseyNumber}</span> : null}
                          {profile?.bloodGroup ? <span>Blood {profile.bloodGroup}</span> : null}
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <div className="rounded-xl bg-white p-2">
                          <QRCodeSVG
                            value={qrValue}
                            size={104}
                            level="M"
                            marginSize={0}
                            bgColor="#ffffff"
                            fgColor="#0A0A0A"
                            title={`ACTICOS digital ID ${memberId}`}
                          />
                        </div>
                        <p className="font-mono text-[10px] tracking-[0.12em] text-white/60">{memberId}</p>
                        <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-white/40">
                          Scan to verify
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 text-xs sm:grid-cols-4">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">Member ID</p>
                        <p className="tabular-nums mt-1 font-semibold text-white/90">{memberId}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">Date of birth</p>
                        <p className="mt-1 font-semibold text-white/90">
                          {profile?.dateOfBirth ? formatDate(profile.dateOfBirth) : "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">Jersey name</p>
                        <p className="mt-1 truncate font-semibold text-white/90">{profile?.jerseyName || "—"}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">Blood group</p>
                        <p className="mt-1 font-semibold text-white/90">{profile?.bloodGroup || "—"}</p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-[10px] text-white/70 sm:flex-row sm:items-center sm:justify-between">
                      <span>
                        Emergency: {profile?.emergencyContactName || "—"} · {profile?.emergencyContactNumber || "—"}
                      </span>
                      <span className="font-semibold uppercase tracking-[0.18em] text-white/45">
                        ACTICOS Sports and Events
                      </span>
                    </div>

                    <div className="mt-4 flex gap-[2px] opacity-60" aria-hidden>
                      {Array.from({ length: 64 }, (_, index) => (
                        <span
                          key={index}
                          className={index % 3 === 0 ? "h-4 w-[2px] bg-accent" : "h-4 w-[1px] bg-white/35"}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={() => window.print()} className={buttonStyles({ size: "md" })}>
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </button>
                <Link to="/dashboard/profile" className={buttonStyles({ variant: "outline", size: "md" })}>
                  <Pencil className="h-4 w-4" />
                  Edit profile
                </Link>
                <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition hover:underline">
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
