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
    <section className="bg-[#f3f6fc] py-10 lg:py-16">
      <Container className="max-w-5xl">
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_-50px_rgba(8,18,42,0.7)] ring-1 ring-navy-950/5 lg:grid-cols-2">
          <div className="relative hidden overflow-hidden bg-navy-950 p-10 text-white lg:flex lg:flex-col">
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div
                className="absolute inset-0"
                style={{ background: "radial-gradient(110% 100% at 20% 0%, #1e3f8c 0%, #0c1e44 40%, #071228 100%)" }}
              />
              <div className="absolute -right-16 top-10 h-64 w-64 rounded-full bg-flame-500/20 blur-3xl" />
              <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0.6px,transparent_1px)] [background-size:18px_18px]" />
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
