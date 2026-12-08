import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/motion";

export function CommunityCta() {
  return (
    <section className="bg-accent py-16 text-ink lg:py-24">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-ink/75">
                <span aria-hidden className="inline-block h-[2px] w-4 rounded-full bg-ink" />
                Your next match day
              </p>
              <h2 className="mt-3 text-balance font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[44px]">
                Put your team on a professionally run pitch.
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-ink/80 sm:text-base">
                Tell us the sport, the city and the date. We will take care of the grounds, officials, fixtures and
                match-day production.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/contact" className={buttonStyles({ variant: "primary", size: "lg" })}>
                Plan an event
                <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-ink/25 bg-white/90 text-ink hover:bg-white",
                })}
              >
                Create an account
              </Link>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
