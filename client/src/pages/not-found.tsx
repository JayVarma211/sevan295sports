import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useSeo } from "@/lib/seo";

export function NotFoundPage() {
  useSeo({
    title: "Page Not Found",
    description: "The page you are looking for does not exist or has been moved.",
    noIndex: true,
  });

  return (
    <section className="bg-surface py-24">
      <Container className="max-w-xl text-center">
        <span className="inline-flex rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-ink">
          Out of bounds
        </span>
        <p className="tabular-nums mt-4 font-display text-[96px] font-extrabold leading-none tracking-[-0.04em] text-ink">
          404
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">Page not found</h1>
        <p className="mt-3 text-ink-soft">The page you are looking for does not exist or has been moved.</p>
        <Link to="/" className={buttonStyles({ size: "md", className: "mt-7" })}>
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </Container>
    </section>
  );
}
