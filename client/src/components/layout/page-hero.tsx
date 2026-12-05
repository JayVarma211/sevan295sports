import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; to?: string };

function HeroArt() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#051536]" />
      <div className="absolute inset-0 hero-grid opacity-45" />
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />

      <svg
        viewBox="0 0 400 400"
        className="absolute -right-16 top-1/2 hidden h-[440px] w-[440px] -translate-y-1/2 opacity-55 lg:block"
        fill="none"
      >
        <circle cx="200" cy="200" r="190" stroke="rgba(147,197,253,0.1)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="140" stroke="rgba(147,197,253,0.08)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="92" stroke="rgba(96,165,250,0.16)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="45" stroke="rgba(163,230,53,0.45)" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="6" fill="#a3e635" opacity="0.85" />
        <path d="M200 10v380M10 200h380" stroke="rgba(255,255,255,0.04)" />
      </svg>
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumb = [],
  backgroundImage,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumb?: Crumb[];
  backgroundImage?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden bg-navy-950 text-white", className)}>
      <HeroArt />
      {backgroundImage ? (
        <>
          <img
            src={backgroundImage}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/60"
          />
        </>
      ) : null}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy-950/85 to-transparent" aria-hidden />

      <Container className="relative py-12 lg:py-16">
        {breadcrumb.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="mb-6 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-white/55 backdrop-blur-md"
          >
            {breadcrumb.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 ? <ChevronRight className="h-3 w-3 text-white/25" aria-hidden /> : null}
                {crumb.to ? (
                  <Link to={crumb.to} className="transition hover:text-white">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white/80">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        <div className="max-w-3xl animate-rise">
          {eyebrow ? (
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-flame-300">
              <span className="h-1.5 w-1.5 rounded-full bg-flame-400" />
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-3 font-display text-[38px] font-bold leading-[1.04] tracking-[-0.025em] sm:text-[52px] lg:text-[60px]">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">{description}</p>
          ) : null}
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
      </Container>
    </section>
  );
}
