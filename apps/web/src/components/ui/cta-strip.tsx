import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";

export function CtaStrip({
  title,
  description,
  primaryLabel = "Get in touch",
  primaryTo = "/contact",
  secondaryLabel,
  secondaryTo,
}: {
  title: string;
  description: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}) {
  return (
    <section className="bg-[#f3f6fc] py-12 lg:py-16">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c1e44] via-[#122550] to-[#122550] p-7 shadow-[0_30px_70px_-40px_rgba(8,18,42,0.8)] sm:p-10">
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="absolute -left-10 -top-20 h-64 w-64 rounded-full bg-flame-500/20 blur-3xl" />
            <div className="absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl" />
            <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0.6px,transparent_1px)] [background-size:20px_20px]" />
          </div>
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-[28px] font-bold leading-tight text-white sm:text-[34px]">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-blue-100/80 sm:text-base">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to={primaryTo} className={buttonStyles({ size: "md", className: "px-5" })}>
                {primaryLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {secondaryLabel && secondaryTo ? (
                <Link to={secondaryTo} className={buttonStyles({ variant: "outline", size: "md" })}>
                  {secondaryLabel}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
