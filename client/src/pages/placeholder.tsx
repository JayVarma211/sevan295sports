import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="bg-surface py-20 lg:py-28">
      <Container className="max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-ink">
          <Sparkles className="h-3.5 w-3.5" />
          Next milestone
        </span>
        <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] text-ink sm:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-soft">{description}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className={buttonStyles({ size: "md" })}>
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link to="/admin/login" className={buttonStyles({ variant: "outline", size: "md" })}>
            Admin Login
          </Link>
        </div>
      </Container>
    </section>
  );
}
