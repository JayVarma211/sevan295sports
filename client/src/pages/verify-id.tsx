import { useEffect, useState } from "react";
import { AlertCircle, BadgeCheck, CalendarDays, ShieldCheck, UserRound } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SkeletonBlock } from "@/components/ui/states";
import { api, type DigitalIdVerification } from "@/lib/api";
import { formatDate, initials, roleLabel } from "@/lib/format";
import { editorialCricketImage } from "@/lib/tournament-images";

export function VerifyIdPage() {
  const { userId = "" } = useParams();
  const [data, setData] = useState<DigitalIdVerification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .verifyDigitalId(userId)
      .then((next) => {
        if (active) setData(next);
      })
      .catch((caught) => {
        if (active) {
          setData(null);
          setError(caught instanceof Error ? caught.message : "This digital ID could not be verified.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <>
      <PageHero
        eyebrow="Digital ID"
        title="Member verification"
        description="Scanning an ACTICOS digital ID opens this page so organisers can confirm the member and their status."
        backgroundImage={editorialCricketImage(3)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Verify ID" }]}
      />

      <section className="bg-surface py-14 lg:py-20">
        <Container className="max-w-3xl">
          {loading ? (
            <SkeletonBlock className="h-64 rounded-2xl" />
          ) : error || !data ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-display text-xl font-bold">ID not verified</p>
                  <p className="mt-1">{error ?? "This digital ID does not match an active ACTICOS account."}</p>
                  <Link to="/contact" className={buttonStyles({ size: "sm", className: "mt-4" })}>
                    Contact support
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="flex flex-col gap-4 bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-center gap-4">
                  {data.avatarUrl ? (
                    <img
                      src={data.avatarUrl}
                      alt={data.name}
                      className="h-16 w-16 rounded-2xl border border-white/20 object-cover"
                    />
                  ) : (
                    <span className="grid h-16 w-16 place-items-center rounded-2xl bg-accent font-display text-2xl font-extrabold text-ink">
                      {initials(data.name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">ACTICOS member</p>
                    <h1 className="mt-1 truncate font-display text-2xl font-extrabold tracking-[-0.02em]">
                      {data.name}
                    </h1>
                    <p className="mt-1 font-mono text-xs tracking-[0.12em] text-white/65">{data.memberId}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                    data.valid
                      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                      : "border-red-400/40 bg-red-500/15 text-red-200"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  {data.valid ? "Active member" : "Inactive account"}
                </span>
              </div>

              <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
                <div className="rounded-xl border border-line bg-surface p-4">
                  <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Member details
                  </p>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-soft">Member ID</dt>
                      <dd className="font-semibold text-ink">{data.memberId}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-soft">Role</dt>
                      <dd className="text-right font-semibold text-ink">
                        {data.roles.map((role) => roleLabel(role.key)).join(", ") || "Member"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-soft">Member since</dt>
                      <dd className="font-semibold text-ink">{formatDate(data.joinedAt)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-soft">Status</dt>
                      <dd className="font-semibold text-ink">{data.valid ? "Active" : "Inactive"}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-line bg-surface p-4">
                  <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                    <UserRound className="h-3.5 w-3.5" />
                    {data.isPlayer ? "Player profile" : "Account profile"}
                  </p>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-soft">Playing style</dt>
                      <dd className="font-semibold text-ink">{data.playingStyle || "—"}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-soft">Jersey number</dt>
                      <dd className="font-semibold text-ink">{data.jerseyNumber || "—"}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-soft">Initials</dt>
                      <dd className="font-semibold text-ink">{data.playerInitials || "—"}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="inline-flex items-center gap-1.5 text-ink-soft">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Verified
                      </dt>
                      <dd className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        QR record
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-6 py-4 text-xs text-ink-soft sm:px-8">
                <span>This page shows only public membership details.</span>
                <Link to="/contact" className="font-semibold text-ink hover:underline">
                  Report an issue
                </Link>
              </div>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
