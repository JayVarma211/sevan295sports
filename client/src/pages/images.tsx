import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Camera, ImagePlus, Loader2, X } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { api, type MediaImage } from "@/lib/api";
import { editorialCricketImage } from "@/lib/tournament-images";
import { EASE_EDITORIAL, StaggerGroup, StaggerItem } from "@/motion";

export function ImagesPage() {
  const [images, setImages] = useState<MediaImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MediaImage | null>(null);

  useEffect(() => {
    let active = true;
    api
      .media()
      .then((rows) => {
        if (!active) return;
        setImages(rows.filter((row) => !["logos", "players"].includes(row.category.toLowerCase())));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Images"
        description="Tournaments, events, activities and everything in between — photographs from across the Acticos calendar, posted by our team."
        backgroundImage={editorialCricketImage(0)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Images" }]}
      >
        <Link to="/contact" className={buttonStyles({ variant: "accent", size: "md" })}>
          Talk to our team
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>

      <section className="bg-surface py-16 lg:py-24">
        <Container>
          <SectionHeading
            eyebrow="From the ground"
            title="Moments from every event"
            description="A running gallery of tournament days, corporate events, community activities and the people who make them happen."
          />

          {loading ? (
            <div className="mt-10 flex items-center justify-center rounded-2xl border border-line bg-white p-16 text-sm text-ink-soft">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
              Loading gallery…
            </div>
          ) : images.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-line bg-white p-10 text-center sm:p-14">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ink text-accent">
                <Camera className="h-6 w-6" strokeWidth={1.8} />
              </span>
              <p className="mt-5 font-display text-2xl font-bold text-ink">Gallery coming soon</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Photos from our tournaments, events and community activities will appear here. Check back soon, or talk
                to our team about what is coming up next.
              </p>
              <Link to="/contact" className={buttonStyles({ size: "md", className: "mt-5" })}>
                Talk to our team
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <StaggerGroup className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image) => (
                <StaggerItem key={image.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(image)}
                    className="group block w-full overflow-hidden rounded-2xl border border-line bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-ink/40 hover:shadow-[0_22px_45px_-30px_rgba(10,10,10,0.32)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink">
                      <img
                        src={image.url}
                        alt={image.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 px-5 py-4">
                      <p className="truncate text-sm font-semibold text-ink">{image.name}</p>
                      <ImagePlus className="h-4 w-4 shrink-0 text-ink-soft transition group-hover:text-ink" />
                    </div>
                  </button>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </Container>
      </section>

      <AnimatePresence>
        {selected ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm sm:p-8"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-ink"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close image"
                className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-ink/70 text-white backdrop-blur transition hover:bg-ink"
              >
                <X className="h-4 w-4" />
              </button>
              <img src={selected.url} alt={selected.name} className="max-h-[78vh] w-full object-contain" />
              <p className="border-t border-white/10 px-5 py-4 text-sm font-semibold text-white">{selected.name}</p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <CtaStrip
        title="Planning something worth photographing?"
        description="Leagues, tours, corporate festivals or a community day — tell us what is coming and we will help you stage it."
        primaryLabel="Start a conversation"
        primaryTo="/contact"
        secondaryLabel="Explore services"
        secondaryTo="/services"
      />
    </>
  );
}
