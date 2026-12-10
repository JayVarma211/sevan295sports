import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/motion";

export function CtaStrip({
  eyebrow = "Next step",
  title,
  description,
  primaryLabel = "Get in touch",
  primaryTo = "/contact",
  secondaryLabel,
  secondaryTo,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}) {
  return (
    <section className="border-t border-line bg-accent py-14 text-ink lg:py-20">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-ink/75">
                <span aria-hidden className="inline-block h-[2px] w-4 rounded-full bg-ink" />
                {eyebrow}
              </p>
              <h2 className="mt-2 font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[38px]">
                {title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink/80 sm:text-base">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to={primaryTo} className={buttonStyles({ variant: "primary", size: "md", className: "px-6" })}>
                {primaryLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-0.5" />
              </Link>
              {secondaryLabel && secondaryTo ? (
                <Link
                  to={secondaryTo}
                  className={buttonStyles({
                    variant: "outline",
                    size: "md",
                    className: "border-ink/25 bg-white/90 text-ink hover:bg-white",
                  })}
                >
                  {secondaryLabel}
                </Link>
              ) : null}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
