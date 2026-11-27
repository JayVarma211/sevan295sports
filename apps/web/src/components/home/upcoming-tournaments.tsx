import { ArrowRight, CalendarDays, Loader2, MapPin, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import { TournamentArt } from "@/components/home/tournament-art";
import { buttonStyles } from "@/components/ui/button";
import type { Tournament } from "@/lib/api";
import { formatDateRange } from "@/lib/format";

export function UpcomingTournaments({ tournaments, loading }: { tournaments: Tournament[]; loading: boolean }) {
  const upcoming = tournaments
    .filter((tournament) => tournament.status === "upcoming" || tournament.status === "live")
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 3);

  return (
    <section aria-labelledby="upcoming-tournaments">
      <div data-reveal className="mb-5 flex items-center justify-between gap-4">
        <h2
          id="upcoming-tournaments"
          className="flex items-center gap-2 font-display text-[22px] font-bold leading-none text-navy-900 sm:text-[30px]"
        >
          <Trophy className="h-5 w-5 shrink-0 text-flame-500 sm:h-6 sm:w-6" strokeWidth={2.2} />
          Upcoming Tournaments
        </h2>
        <Link
          to="/tournaments"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600"
        >
          View All
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl bg-white p-12 text-sm text-slate-500 ring-1 ring-navy-950/5">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
          Loading tournaments…
        </div>
      ) : upcoming.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((tournament, index) => (
            <article
              key={tournament.id}
              data-reveal
              className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_-18px_rgba(13,27,58,0.35)] ring-1 ring-navy-950/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_45px_-22px_rgba(13,27,58,0.5)]"
            >
              <Link to={`/tournaments/${tournament.slug}`} className="block" aria-label={`Open ${tournament.name}`}>
                <TournamentArt
                  variant={(["summer", "champions", "winter"] as const)[index % 3]}
                  className="transition duration-500 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4 pb-[18px]">
                <h3 className="font-display text-[20px] font-bold leading-tight text-navy-900">
                  <Link to={`/tournaments/${tournament.slug}`} className="transition hover:text-flame-600">
                    {tournament.name}
                  </Link>
                </h3>
                <ul className="mt-2 space-y-1.5 text-[13px] text-slate-600">
                  <li className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-navy-400" />
                    {tournament.durationLabel ?? formatDateRange(tournament.startDate, tournament.endDate)}
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-navy-400" />
                    {tournament.venueCity ?? tournament.groundName ?? "Venue TBA"}
                  </li>
                </ul>
                <Link
                  to={`/tournaments/${tournament.slug}`}
                  className={buttonStyles({ size: "sm", className: "mt-3.5 w-[162px] justify-center px-4" })}
                >
                  Register Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center">
          <p className="font-display text-xl font-bold text-navy-900">No tournaments open yet</p>
          <p className="mt-1 text-sm text-slate-500">New competitions will appear here as soon as they are published.</p>
          <Link to="/tournaments" className={buttonStyles({ size: "sm", className: "mt-4" })}>
            View tournaments
          </Link>
        </div>
      )}
    </section>
  );
}
