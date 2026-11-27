import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; to?: string };

function HeroArt() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 120% at 85% 10%, #1e3f8c 0%, #0c1e44 32%, #0c1e44 62%, #071228 100%)",
        }}
      />
      <div className="absolute -right-20 -top-24 h-96 w-96 rounded-full bg-sky-400/20 blur-[110px]" />
      <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-flame-500/10 blur-[100px]" />
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.4)_0.6px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />

      <svg
        viewBox="0 0 400 400"
        className="absolute -right-16 top-1/2 hidden h-[420px] w-[420px] -translate-y-1/2 opacity-70 lg:block"
        fill="none"
      >
        <circle cx="200" cy="200" r="190" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="140" stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="92" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="44" stroke="rgba(251,106,18,0.5)" strokeWidth="2" />
        <circle cx="200" cy="200" r="8" fill="#fb6a12" opacity="0.8" />
        <path d="M200 20v360M20 200h360" stroke="rgba(255,255,255,0.04)" />
      </svg>
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumb = [],
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumb?: Crumb[];
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden bg-navy-950 text-white", className)}>
      <HeroArt />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy-950/80 to-transparent" aria-hidden />

      <Container className="relative py-12 lg:py-16">
        {breadcrumb.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-white/50">
            {breadcrumb.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 ? <ChevronRight className="h-3 w-3 text-white/25" aria-hidden /> : null}
                {crumb.to ? (
                  <Link to={crumb.to} className="transition hover:text-white">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white/75">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        <div className="max-w-3xl animate-rise">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-flame-400">{eyebrow}</p>
          ) : null}
          <h1 className="mt-3 font-display text-[44px] font-extrabold uppercase leading-[0.92] tracking-tight sm:text-[58px] lg:text-[66px]">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">{description}</p>
          ) : null}
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
      </Container>
    </section>
  );
}
