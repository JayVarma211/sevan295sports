import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { Tournament } from "@/lib/api";
import { formatDateRange } from "@/lib/format";
import { DEFAULT_TOURNAMENT_IMAGE, tournamentImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";

export function UpcomingTournaments({ tournaments, loading }: { tournaments: Tournament[]; loading: boolean }) {
  const upcoming = tournaments
    .filter((tournament) => tournament.status === "upcoming" || tournament.status === "live")
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const paused = useRef(false);

  const updateButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 8);
    setCanNext(track.scrollLeft < track.scrollWidth - track.clientWidth - 8);
  }, []);

  useEffect(() => {
    updateButtons();
  }, [upcoming.length, updateButtons]);

  const scrollByCard = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("[data-carousel-card]");
    const amount = card ? card.offsetWidth + 20 : track.clientWidth * 0.8;
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 8;
    if (direction === 1 && atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    track.scrollBy({ left: amount * direction, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (upcoming.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!paused.current) scrollByCard(1);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [upcoming.length, scrollByCard]);

  return (
    <section className="relative overflow-hidden bg-mist py-20 lg:py-24" aria-labelledby="upcoming-tournaments">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_50%_0%,rgba(37,99,235,0.1),transparent_70%)]" aria-hidden />
      <Container className="relative">
        <SectionHeading
          id="upcoming-tournaments"
          eyebrow="Featured fixtures"
          title="Upcoming Tournaments"
          description="Register your team, follow the schedule and compete in professionally managed cricket events."
          action={
            <div className="flex items-center gap-2">
              <Link to="/tournaments" className="mr-1 hidden items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 sm:inline-flex">
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                aria-label="Previous tournaments"
                onClick={() => scrollByCard(-1)}
                disabled={!canPrev}
                className="grid h-10 w-10 place-items-center rounded-full border border-navy-200 bg-white text-navy-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next tournaments"
                onClick={() => scrollByCard(1)}
                disabled={!canNext}
                className="grid h-10 w-10 place-items-center rounded-full bg-navy-950 text-white shadow-[0_10px_24px_-12px_rgba(4,18,46,0.8)] transition hover:-translate-y-0.5 hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          }
        />

        {loading ? (
          <div className="home-card-light flex items-center justify-center gap-3 rounded-2xl p-12 text-sm text-slate-500">
            <span className="h-2.5 w-2.5 animate-ping rounded-full bg-brand-500" />
            Loading tournaments…
          </div>
        ) : upcoming.length > 0 ? (
          <div
            ref={trackRef}
            onScroll={updateButtons}
            onMouseEnter={() => { paused.current = true; }}
            onMouseLeave={() => { paused.current = false; }}
            onFocus={() => { paused.current = true; }}
            onBlur={() => { paused.current = false; }}
            className="carousel-track -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-4"
          >
            {upcoming.map((tournament, index) => {
              const image = tournament.imageUrl || tournamentImage(tournament.slug, tournament.name);
              return (
                <motion.article
                  key={tournament.id}
                  data-carousel-card
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.2), ease: [0.22, 1, 0.36, 1] }}
                  className="home-card-light group flex w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
                >
                  <Link
                    to={`/tournaments/${tournament.slug}`}
                    className="relative block h-[190px] overflow-hidden bg-navy-950"
                    aria-label={`Open ${tournament.name}`}
                  >
                    <img
                      src={image}
                      alt={tournament.name}
                      loading="lazy"
                      onError={(event) => {
                        if (event.currentTarget.src !== window.location.origin + DEFAULT_TOURNAMENT_IMAGE) {
                          event.currentTarget.src = DEFAULT_TOURNAMENT_IMAGE;
                        }
                      }}
                      className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/10 to-transparent" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-navy-950 shadow-lg backdrop-blur">
                      {tournament.status === "live" ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flame-600" /> : null}
                      {tournament.status === "live" ? "Live" : tournament.category === "corporate" ? "Corporate" : "Open"}
                    </span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-950/55 px-2.5 py-1 text-[10px] font-bold text-white/85 backdrop-blur-md">
                      <Trophy className="h-3 w-3 text-flame-300" />
                      {tournament.prizePool ?? "Prize TBA"}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="line-clamp-2 font-display text-[19px] font-extrabold leading-tight tracking-[-0.035em] text-navy-950">
                      <Link to={`/tournaments/${tournament.slug}`} className="transition hover:text-brand-700">
                        {tournament.name}
                      </Link>
                    </h3>
                    <ul className="mt-3.5 space-y-2 text-[12px] font-medium text-slate-500">
                      <li className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 shrink-0 text-brand-500" />
                        {tournament.durationLabel ?? formatDateRange(tournament.startDate, tournament.endDate)}
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
                        {tournament.venueCity ?? tournament.groundName ?? "Venue TBA"}
                      </li>
                      <li className="flex items-center gap-2">
                        <Users className="h-4 w-4 shrink-0 text-brand-500" />
                        {tournament.maxTeams ? `Up to ${tournament.maxTeams} teams` : "Open entries"} · {tournament.format}
                      </li>
                    </ul>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <Link to={`/tournaments/${tournament.slug}`} className={cn(buttonStyles({ size: "sm", className: "px-4" }))}>
                        Register now
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover/button:translate-x-0.5" />
                      </Link>
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-green-sage">
                        {tournament.sport}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="home-card-light rounded-2xl border-dashed p-10 text-center">
            <p className="font-display text-xl font-bold text-navy-950">No tournaments open yet</p>
            <p className="mt-1 text-sm text-slate-500">New competitions will appear here as soon as they are published.</p>
            <Link to="/tournaments" className={buttonStyles({ size: "sm", className: "mt-4" })}>
              View tournaments
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}
