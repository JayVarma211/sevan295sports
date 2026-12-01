import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";

export function CommunityCta() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-ink via-forest-800 to-forest-700 py-16 text-white lg:py-20">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-brand-500/20 blur-[90px]" />
        <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-cyan-muted/15 blur-[90px]" />
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.7)_0.6px,transparent_1px)] [background-size:18px_18px]" />
      </div>

      <Container className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div data-reveal>
          <h2 className="font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-[44px]">
            Be a Part of the Cricket Community
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/55">
            Register now and be a part of our growing cricket family.
          </p>
        </div>
        <Link
          to="/register"
          data-reveal
          className={buttonStyles({
            size: "lg",
            className: "group w-full shrink-0 justify-center sm:w-auto",
          })}
        >
          Join Now
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </Container>
    </section>
  );
}
