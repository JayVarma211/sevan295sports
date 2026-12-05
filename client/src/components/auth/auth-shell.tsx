import { CheckCircle2, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-mist py-10 lg:py-16">
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-brand-500/10 blur-[130px]" aria-hidden />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-aqua/10 blur-[130px]" aria-hidden />
      <Container className="relative max-w-5xl">
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-[0_34px_90px_-50px_rgba(4,18,46,0.65)] ring-1 ring-navy-950/[0.06] lg:grid-cols-2">
          <div className="relative hidden overflow-hidden bg-navy-950 p-10 text-white lg:flex lg:flex-col">
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div
                className="absolute inset-0"
                style={{ background: "radial-gradient(120% 110% at 18% 0%, #1d4ed8 0%, #0a2a63 42%, #04122e 100%)" }}
              />
              <div className="absolute -right-16 top-10 h-64 w-64 rounded-full bg-aqua/20 blur-3xl" />
              <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-flame-400/10 blur-3xl" />
              <div className="absolute inset-0 hero-grid opacity-50" />
            </div>

            <div className="relative flex flex-1 flex-col">
              <Link to="/" aria-label="ACTICOS Sports and Events home">
                <Logo full />
              </Link>

              <div className="mt-auto">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">
                  <ShieldCheck className="h-3.5 w-3.5 text-flame-400" />
                  Secure access
                </span>
                <p className="mt-5 font-display text-4xl font-bold leading-[1.02]">
                  Your tournament,
                  <br />
                  one login away.
                </p>
                <ul className="mt-6 space-y-3">
                  {["Follow live matches and scorecards", "Manage teams, players and fixtures", "Track stats and leaderboards"].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-white/70">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-flame-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-10 text-xs text-white/35">© {new Date().getFullYear()} ACTICOS Sports and Events</p>
            </div>
          </div>

          <div className="p-6 sm:p-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-flame-600">{eyebrow}</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold leading-none text-navy-900">{title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{subtitle}</p>

            <div className="mt-6">{children}</div>

            {footer ? <div className="mt-6 border-t border-navy-100 pt-5 text-sm text-slate-600">{footer}</div> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
