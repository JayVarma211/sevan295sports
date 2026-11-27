import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, MapPin, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { TournamentCard } from "@/components/shared/tournament-card";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api, type EventItem, type Tournament } from "@/lib/api";
import { formatDateRange } from "@/lib/format";
import { toTournamentCard } from "@/lib/mappers";

export function SportEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.events(), api.tournaments()])
      .then(([nextEvents, nextTournaments]) => {
        if (!active) return;
        setEvents(nextEvents);
        setTournaments(nextTournaments);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featured = events[0] ?? null;
  const tournamentPreview = tournaments.filter((tournament) => tournament.status !== "completed").slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Sport & Events"
        description="A calendar built around cricket — flagship tournaments, corporate nights, community cups and tours."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "About Us", to: "/about" }, { label: "Sport & Events" }]}
      />

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Featured event"
            title={featured?.title ?? "Our events calendar"}
            description={featured?.description ?? "Published events from the ACTICOS platform will appear here."}
            action={
              <Link to="/news" className={buttonStyles({ size: "md" })}>
                View events
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          {featured ? (
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c1e44] via-[#122550] to-[#1e3f8c] p-7 text-white shadow-[0_30px_70px_-40px_rgba(8,18,42,0.8)] sm:p-10">
              <div className="pointer-events-none absolute inset-0" aria-hidden>
                <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-flame-500/25 blur-3xl" />
                <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0.6px,transparent_1px)] [background-size:18px_18px]" />
              </div>
              <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-flame-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-flame-300 ring-1 ring-flame-500/25">
                    <Trophy className="h-3.5 w-3.5" />
                    {featured.category}
                  </span>
                  <h2 className="mt-4 font-display text-4xl font-bold leading-none sm:text-5xl">{featured.title}</h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">{featured.description ?? "Event details coming soon."}</p>
                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-flame-400" />
                      {featured.startDate ? formatDateRange(featured.startDate, featured.endDate ?? featured.startDate) : "Date TBA"}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-flame-400" />
                      {featured.city ?? featured.venue ?? "Venue TBA"}
                    </span>
                  </div>
                  <Link to={`/events/${featured.slug}`} className={buttonStyles({ size: "md", className: "mt-6" })}>
                    Event details
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: String(events.length), label: "Events" },
                    { value: featured.category, label: "Category" },
                    { value: featured.city ?? "TBA", label: "City" },
                    { value: featured.published ? "Open" : "Draft", label: "Status" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-4 backdrop-blur">
                      <p className="truncate font-display text-2xl font-bold">{item.value}</p>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">Loading events…</div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center text-sm text-slate-500">
              No events published yet.
            </div>
          )}
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Upcoming calendar"
            title="Events to look forward to"
            description="Tournaments, corporate nights and community meets across our host cities."
          />
          {events.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-3">
              {events.slice(0, 6).map((event) => (
                <Link key={event.id} to={`/events/${event.slug}`} className="rounded-2xl border border-navy-100 bg-[#f9fbff] p-6 transition hover:-translate-y-1 hover:border-flame-200 hover:shadow-lg">
                  <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-flame-600 ring-1 ring-flame-200">
                    {event.category}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold leading-tight text-navy-900">{event.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{event.description ?? "Details coming soon."}</p>
                  <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-navy-400" />
                      {event.startDate ? formatDateRange(event.startDate, event.endDate ?? event.startDate) : "Date TBA"}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-navy-400" />
                      {event.city ?? event.venue ?? "Venue TBA"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center text-sm text-slate-500">
              No upcoming events yet.
            </div>
          )}
        </Container>
      </section>

      <section className="bg-[#f3f6fc] py-14 lg:py-18">
        <Container>
          <SectionHeading
            eyebrow="Tournament spotlight"
            title="Open for registration"
            description="A few of the tournaments currently accepting entries."
            action={
              <Link to="/bapl/tournaments" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600">
                All tournaments
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          {tournamentPreview.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tournamentPreview.map((tournament, index) => (
                <TournamentCard key={tournament.id} tournament={toTournamentCard(tournament, index)} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center text-sm text-slate-500">
              No tournaments are open for registration right now.
            </div>
          )}
        </Container>
      </section>

      <CtaStrip
        title="Have an event in mind?"
        description="Tell us the sport, city and scale — we will handle the rest."
        primaryLabel="Plan your event"
        primaryTo="/contact"
        secondaryLabel="View services"
        secondaryTo="/services"
      />
    </>
  );
}
