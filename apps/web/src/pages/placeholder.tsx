import { ArrowLeft, Flame } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="relative overflow-hidden bg-[#f3f6fc] py-20 lg:py-28">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-navy-100/70 to-transparent"
        aria-hidden
      />
      <Container className="relative max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-flame-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-flame-700 ring-1 ring-flame-200">
          <Flame className="h-3.5 w-3.5" />
          Next milestone
        </span>
        <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.95] text-navy-900 sm:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">{description}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className={buttonStyles({ size: "md" })}>
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            to="/admin/login"
            className={buttonStyles({
              variant: "ghost",
              size: "md",
              className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50",
            })}
          >
            Admin Login
          </Link>
        </div>
      </Container>
    </section>
  );
}
