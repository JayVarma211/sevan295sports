import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; to?: string };

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumb = [],
  backgroundImage,
  children,
  aside,
  className,
  titleClassName,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumb?: Crumb[];
  backgroundImage?: string;
  children?: ReactNode;
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
}) {
  const titleParts = title.split("—");
  return (
    <section className={cn("relative isolate overflow-hidden border-b border-white/10 bg-ink text-white", className)}>
      {backgroundImage ? (
        <>
          <img
            src={backgroundImage}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/65"
          />
        </>
      ) : null}

      <Container className="relative py-12 lg:py-16">
        {breadcrumb.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-white/60"
          >
            {breadcrumb.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 ? <ChevronRight className="h-3 w-3 text-white/35" aria-hidden /> : null}
                {crumb.to ? (
                  <Link to={crumb.to} className="transition hover:text-white">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-medium text-white">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        <div className={cn("grid gap-10", aside && "lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center")}>
          <div className="max-w-3xl">
            {eyebrow ? (
              <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-accent">
                <span aria-hidden className="inline-block h-[2px] w-4 rounded-full bg-accent" />
                {eyebrow}
              </p>
            ) : null}
            <h1
              className={cn(
                "mt-3 break-words text-balance font-display text-[36px] font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-[52px] lg:text-[60px]",
                titleClassName,
              )}
            >
              {titleParts.length === 2 ? (
                <>
                  {titleParts[0].trim()}
                  <span className="mx-1.5 align-middle text-[0.5em] font-semibold text-white/45 sm:mx-2">—</span>
                  {titleParts[1].trim()}
                </>
              ) : (
                title
              )}
            </h1>
            {description ? (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{description}</p>
            ) : null}
            {children ? <div className="mt-7">{children}</div> : null}
          </div>
          {aside ? <div className="justify-self-start lg:justify-self-end">{aside}</div> : null}
        </div>
      </Container>
    </section>
  );
}
