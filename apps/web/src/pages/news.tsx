import { useEffect, useState } from "react";
import { AlertCircle, ArrowRight, ArrowUpRight, CalendarDays, Loader2, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type EventItem, type NewsItem } from "@/lib/api";
import { formatDate, formatDateTime } from "@/lib/format";

export function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.news(), api.events()])
      .then(([nextNews, nextEvents]) => {
        if (!active) return;
        setNews(nextNews);
        setEvents(nextEvents);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load news and events.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const [featured, ...rest] = news;

  return (
    <>
      <PageHero
        eyebrow="Latest updates"
        title="News & Events"
        description="Tournament announcements, community stories and the next dates on the ACTICOS calendar."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "News & Events" }]}
      />

      <section className="bg-[#f3f6fc] py-12 lg:py-16">
        <Container>
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl bg-white p-16 text-sm text-slate-500 ring-1 ring-navy-950/5">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
              Loading updates…
            </div>
          ) : error ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          ) : !featured ? (
            <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-navy-950/5">
              <p className="font-display text-2xl font-bold text-navy-900">No news published yet</p>
              <p className="mt-2 text-sm text-slate-500">Check back soon for tournament updates and stories.</p>
            </div>
          ) : (
            <>
              <div className="mb-8 flex items-end justify-between gap-4">
                <SectionHeading eyebrow="Featured" title="Top story" className="mb-0" />
                <Link to="/contact" className={buttonStyles({ variant: "ghost", size: "sm", className: "hidden border border-navy-200 bg-white text-navy-800 hover:bg-navy-50 sm:inline-flex" })}>
                  Media enquiries
                </Link>
              </div>

              <article className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c1e44] via-[#122550] to-[#1e3f8c] text-white shadow-[0_30px_70px_-40px_rgba(8,18,42,0.8)]">
                {featured.imageUrl ? (
                  <img src={featured.imageUrl} alt={featured.title} className="absolute inset-0 h-full w-full object-cover opacity-35" />
                ) : null}
                <div className="relative p-7 sm:p-10">
                  <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0.6px,transparent_1px)] [background-size:18px_18px]" aria-hidden />
                  <div className="relative max-w-3xl">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-bold uppercase tracking-[0.16em] text-white/80 ring-1 ring-white/15">
                        {featured.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-white/55">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDateTime(featured.publishedAt)}
                      </span>
                    </div>
                    <h2 className="mt-5 font-display text-4xl font-bold leading-[1.02] sm:text-5xl">{featured.title}</h2>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">{featured.excerpt}</p>
                    <Link to={`/news/${featured.slug}`} className={buttonStyles({ variant: "white", size: "md", className: "mt-7" })}>
                      Read story
                      <ArrowRight className="h-4 w-4 text-flame-500" />
                    </Link>
                  </div>
                </div>
              </article>
            </>
          )}
        </Container>
      </section>

      {!loading && !error && rest.length > 0 ? (
        <section className="bg-white py-14 lg:py-18">
          <Container>
            <SectionHeading
              eyebrow="Newsroom"
              title="More from ACTICOS"
              description="Match reports, tournament updates and stories from the cricket community."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((item) => (
                <article key={item.id} className="group flex flex-col overflow-hidden rounded-2xl bg-[#f9fbff] ring-1 ring-navy-950/5 transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(13,27,58,0.45)]">
                  <div className="relative h-32 bg-gradient-to-br from-navy-800 to-flame-600">
                    {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" /> : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      <span className="rounded-full bg-flame-50 px-2 py-0.5 text-flame-700 ring-1 ring-flame-200">{item.category}</span>
                      <span className="text-slate-400">{formatDateTime(item.publishedAt)}</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold leading-tight text-navy-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.excerpt}</p>
                    <Link to={`/news/${item.slug}`} className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-navy-600 transition group-hover:text-flame-600">
                      Read more
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Calendar"
              title="Upcoming events"
              description="Add these to your calendar — registrations open ahead of each event."
              className="mb-4"
            />
            <p className="text-sm leading-relaxed text-slate-600">
              Want event alerts before registrations open? Join the community and we will keep you posted.
            </p>
            <Link to="/register" className={buttonStyles({ size: "md", className: "mt-5" })}>
              Join the community
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {events.length === 0 && !loading ? (
              <div className="rounded-2xl bg-white p-6 text-sm text-slate-500 ring-1 ring-navy-950/5">
                No upcoming events are published right now.
              </div>
            ) : (
              events.map((event) => (
                <article key={event.id} className="flex flex-col gap-3 overflow-hidden rounded-2xl bg-white p-5 ring-1 ring-navy-950/5 sm:flex-row sm:items-center sm:justify-between">
                  {event.imageUrl ? <img src={event.imageUrl} alt={event.title} className="h-20 w-full rounded-xl object-cover sm:h-16 sm:w-24" /> : null}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-xl font-bold text-navy-900">{event.title}</p>
                      <span className="rounded-full bg-flame-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-flame-700 ring-1 ring-flame-200">
                        {event.category}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{event.description}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-navy-400" />
                        {formatDate(event.startDate)}
                        {event.endDate && event.endDate !== event.startDate ? ` – ${formatDate(event.endDate)}` : ""}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-navy-400" />
                        {[event.venue, event.city].filter(Boolean).join(", ") || "Venue TBA"}
                      </span>
                    </div>
                  </div>
                  <Link to={`/events/${event.slug}`} className={buttonStyles({ size: "sm", className: "shrink-0 px-4" })}>
                    View event
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </article>
              ))
            )}
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Have a story for us?"
        description="Community milestones, tournament results or a player journey worth sharing — send it our way."
        primaryLabel="Share with us"
        primaryTo="/contact"
        secondaryLabel="Follow BAPL"
        secondaryTo="/bapl"
      />
    </>
  );
}
