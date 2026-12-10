import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SkeletonBlock } from "@/components/ui/states";
import { api, type EventItem } from "@/lib/api";
import { formatDate, formatDateRange } from "@/lib/format";
import { useSeo } from "@/lib/seo";

export function EventDetailPage() {
  const { slug = "" } = useParams();
  const [item, setItem] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);

  useSeo({
    enabled: Boolean(item),
    title: item?.title,
    description: item?.description ?? (item ? `${item.title} — event by ACTICOS Sports and Events.` : undefined),
    path: `/events/${slug}`,
    image: item?.imageUrl ?? undefined,
    type: "article",
    jsonLd: item
      ? {
          "@context": "https://schema.org",
          "@type": "Event",
          name: item.title,
          description: item.description ?? undefined,
          startDate: item.startDate ?? undefined,
          endDate: item.endDate ?? undefined,
          eventStatus: "https://schema.org/EventScheduled",
          image: item.imageUrl ?? undefined,
          url: `https://acticossportsandevents.com/events/${item.slug}`,
          location: {
            "@type": "Place",
            name: item.venue ?? item.city ?? "India",
            address: item.city ?? undefined,
          },
          organizer: {
            "@type": "SportsOrganization",
            name: "ACTICOS Sports and Events",
            url: "https://acticossportsandevents.com/",
          },
        }
      : null,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .eventBySlug(slug)
      .then((next) => {
        if (active) setItem(next);
      })
      .catch(() => {
        if (!active) return;
        setItem(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-surface py-16">
        <Container className="max-w-5xl space-y-6">
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-72" />
        </Container>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-surface p-4">
        <div className="max-w-md rounded-2xl border border-line bg-white p-8 text-center text-sm text-ink-soft">
          <AlertCircle className="mx-auto h-6 w-6 text-ink" />
          <p className="mt-3 font-display text-xl font-bold text-ink">Event unavailable</p>
          <p className="mt-1">This event may have been moved or is not currently published.</p>
          <Link to="/news" className={buttonStyles({ size: "sm", className: "mt-5" })}>
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero
        eyebrow={item.category}
        title={item.title}
        description={item.description ?? ""}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "News & Events", to: "/news" }, { label: "Event" }]}
      >
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-white/75">
            <CalendarDays className="h-3.5 w-3.5 text-accent" />
            {item.endDate && item.endDate !== item.startDate
              ? formatDateRange(item.startDate, item.endDate)
              : formatDate(item.startDate)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-white/75">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            {[item.venue, item.city].filter(Boolean).join(", ") || "Venue TBA"}
          </span>
        </div>
      </PageHero>

      <section className="bg-surface py-14 lg:py-20">
        <Container className="grid max-w-5xl gap-6 lg:grid-cols-[1.5fr_1fr]">
          <article className="rounded-2xl border border-line bg-white p-7 sm:p-10">
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="mb-6 max-h-[420px] w-full rounded-xl border border-line object-cover"
              />
            ) : null}
            <p className="whitespace-pre-line text-base leading-8 text-ink-soft">
              {item.description || "Details will be announced soon."}
            </p>
          </article>
          <aside className="space-y-4">
            <div className="rounded-2xl bg-ink p-6 text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Registration</p>
              <p className="mt-2 font-display text-2xl font-bold leading-tight">Want to take part?</p>
              <p className="mt-2 text-sm text-white/65">
                Create your player profile or contact the ACTICOS operations desk for event slots.
              </p>
              <Link to="/register" className={buttonStyles({ variant: "accent", size: "md", className: "mt-5 w-full justify-center" })}>
                Register interest
              </Link>
              <Link
                to="/contact"
                className="mt-3 block text-center text-xs font-semibold text-white/65 underline-offset-4 hover:text-white hover:underline"
              >
                Contact the team
              </Link>
            </div>
            <Link to="/news" className={buttonStyles({ variant: "outline", size: "md", className: "w-full justify-center" })}>
              <ArrowLeft className="h-4 w-4" />
              All news and events
            </Link>
          </aside>
        </Container>
      </section>
    </>
  );
}
