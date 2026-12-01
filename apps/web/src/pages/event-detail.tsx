import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CalendarDays, Loader2, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type EventItem } from "@/lib/api";
import { formatDate, formatDateRange } from "@/lib/format";
import { useSeo } from "@/lib/seo";

export function EventDetailPage() {
  const { slug = "" } = useParams();
  const [item, setItem] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    setError(null);
    api
      .eventBySlug(slug)
      .then((next) => {
        if (active) setItem(next);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load this event.");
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
      <div className="grid min-h-[60vh] place-items-center bg-mist">
        <div className="flex items-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
          Loading event…
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist p-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <AlertCircle className="mx-auto h-6 w-6" />
          <p className="mt-3 font-semibold">Event not found</p>
          <p className="mt-1">{error ?? "This event may have been unpublished or removed."}</p>
          <Link to="/news" className={buttonStyles({ size: "sm", className: "mt-4" })}>Back to events</Link>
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
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-white/70">
            <CalendarDays className="h-3.5 w-3.5" />
            {item.endDate && item.endDate !== item.startDate ? formatDateRange(item.startDate, item.endDate) : formatDate(item.startDate)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-white/70">
            <MapPin className="h-3.5 w-3.5" />
            {[item.venue, item.city].filter(Boolean).join(", ") || "Venue TBA"}
          </span>
        </div>
      </PageHero>

      <section className="bg-mist py-12 lg:py-16">
        <Container className="grid max-w-5xl gap-6 lg:grid-cols-[1.5fr_1fr]">
          <article className="rounded-3xl bg-white p-6 ring-1 ring-navy-950/5 sm:p-9">
            {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="mb-6 max-h-[420px] w-full rounded-2xl object-cover" /> : null}
            <p className="whitespace-pre-line text-[15px] leading-8 text-slate-700">{item.description || "Details will be announced soon."}</p>
          </article>
          <aside className="space-y-4">
            <div className="rounded-2xl bg-navy-900 p-5 text-white">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-flame-300">Registration</p>
              <p className="mt-2 font-display text-2xl font-bold leading-tight">Want to take part?</p>
              <p className="mt-2 text-sm text-white/60">Create your player profile or contact the ACTICOS team for event registration.</p>
              <Link to="/register" className={buttonStyles({ variant: "white", size: "md", className: "mt-4 w-full justify-center" })}>
                Register interest
              </Link>
              <Link to="/contact" className="mt-2 block text-center text-xs font-semibold text-white/60 underline-offset-2 hover:text-white hover:underline">
                Contact the team
              </Link>
            </div>
            <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 transition hover:text-flame-600">
              <ArrowLeft className="h-4 w-4" />
              All news and events
            </Link>
          </aside>
        </Container>
      </section>
    </>
  );
}
