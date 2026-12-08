import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { NewsStoryCard, NewsStoryModal } from "@/components/shared/news-story-card";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState, SkeletonBlock } from "@/components/ui/states";
import { api, type EventItem, type NewsItem } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { editorialCricketImage } from "@/lib/tournament-images";
import { StaggerGroup, StaggerItem } from "@/motion";

function isPlaceholderStory(item: NewsItem) {
  const text = `${item.title} ${item.excerpt ?? ""} ${item.body ?? ""}`.toLowerCase();
  return /\bdemo\b|lorem ipsum|juqelgf|placeholder news|test news|sample news/.test(text);
}

function EventCard({ event, index }: { event: EventItem; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const description = (event.description ?? "").trim();
  const isLong = description.length > 135;
  const cover = event.imageUrl || editorialCricketImage(index + 1);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:border-ink/35 hover:shadow-[0_18px_40px_-24px_rgba(10,10,10,0.16)] sm:flex-row">
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-ink sm:h-auto sm:w-48">
        <img
          src={cover}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-2.5 py-0.5 text-[11px] font-semibold text-accent backdrop-blur-sm">
          {event.category}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-xl font-bold leading-snug text-ink">{event.title}</h3>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDate(event.startDate)}
            {event.endDate && event.endDate !== event.startDate ? ` – ${formatDate(event.endDate)}` : ""}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {[event.venue, event.city].filter(Boolean).join(", ") || "Venue TBA"}
          </span>
        </div>

        {description ? (
          <div className="mt-3">
            <p className={expanded ? "text-sm leading-relaxed text-ink-soft" : "line-clamp-2 text-sm leading-relaxed text-ink-soft"}>
              {description}
            </p>
            {isLong ? (
              <button
                type="button"
                onClick={() => setExpanded((current) => !current)}
                className="mt-1.5 text-xs font-bold text-ink underline-offset-4 hover:underline"
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto pt-4">
          <Link to={`/events/${event.slug}`} className={buttonStyles({ variant: "outline", size: "sm" })}>
            View Event
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStory, setActiveStory] = useState<{ item: NewsItem; cover: string } | null>(null);

  useEffect(() => {
    let active = true;
    const loadNewsAndEvents = () => {
      Promise.all([api.news().catch(() => []), api.events().catch(() => [])])
        .then(([nextNews, nextEvents]) => {
          if (!active) return;
          setNews(nextNews.filter((item) => !isPlaceholderStory(item)));
          setEvents(nextEvents);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };
    setLoading(true);
    loadNewsAndEvents();
    window.addEventListener("acticos:data-updated", loadNewsAndEvents);
    window.addEventListener("focus", loadNewsAndEvents);
    return () => {
      active = false;
      window.removeEventListener("acticos:data-updated", loadNewsAndEvents);
      window.removeEventListener("focus", loadNewsAndEvents);
    };
  }, []);

  return (
    <>
      <PageHero
        eyebrow="Latest Updates"
        title="News & Events"
        description="Tournament reports, maidan stories and upcoming fixtures on the ACTICOS calendar."
        backgroundImage={editorialCricketImage(0)}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "News & Events" }]}
      />

      <section className="bg-surface py-14 lg:py-20">
        <Container>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <SkeletonBlock key={item} className="h-96 rounded-2xl" />
              ))}
            </div>
          ) : news.length === 0 ? (
            <EmptyState
              title="No news published yet"
              description="Check back soon for match recaps, standings reports and tournament updates."
            />
          ) : (
            <>
              <SectionHeading
                eyebrow="Newsroom"
                title="Latest stories"
                description="Match reports, squad announcements and club features from across Mumbai."
                action={
                  <Link
                    to="/contact"
                    className={buttonStyles({ variant: "outline", size: "sm", className: "hidden sm:inline-flex" })}
                  >
                    Media enquiries
                  </Link>
                }
              />
              <StaggerGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {news.map((item, index) => (
                  <StaggerItem key={item.id}>
                    <NewsStoryCard
                      item={item}
                      index={index}
                      onReadMore={(story, cover) => setActiveStory({ item: story, cover })}
                    />
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </>
          )}
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-14 lg:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.45fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Calendar"
              title="Upcoming events"
              description="Key club briefings, corporate networking cups and pre-season sessions."
              className="mb-4"
            />
            <p className="text-sm leading-relaxed text-ink-soft">
              Want fixture alerts and priority registration ahead of each season? Create your ACTICOS player account.
            </p>
            <Link to="/register" className={buttonStyles({ size: "md", className: "mt-6" })}>
              Join the community
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {events.length === 0 && !loading ? (
              <EmptyState title="No upcoming events" description="New community and league events will appear here." />
            ) : (
              events.map((event, index) => <EventCard key={event.id} event={event} index={index} />)
            )}
          </div>
        </Container>
      </section>

      <CtaStrip
        eyebrow="Editorial desk"
        title="Have a story for us?"
        description="Match milestones, club honours or tournament highlights — share them with the editorial desk."
        primaryLabel="Share with us"
        primaryTo="/contact"
        secondaryLabel="Follow BAPL"
        secondaryTo="/bapl"
      />

      <NewsStoryModal
        item={activeStory?.item ?? null}
        cover={activeStory?.cover}
        onClose={() => setActiveStory(null)}
      />
    </>
  );
}
