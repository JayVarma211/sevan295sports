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
    <section className="bg-mist py-12 lg:py-16">
      <Container>
        <div className="relative overflow-hidden rounded-2xl border border-navy-900 bg-[#07183a] p-7 shadow-sm sm:p-10">
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-flame-300">Get started</p>
              <h2 className="mt-2 font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-white sm:text-[34px]">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to={primaryTo} className={buttonStyles({ size: "md", className: "px-5" })}>
                {primaryLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-0.5" />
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
