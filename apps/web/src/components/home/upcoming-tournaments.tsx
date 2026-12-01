import { ArrowRight, CalendarDays, Loader2, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { TournamentArt } from "@/components/home/tournament-art";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { Tournament } from "@/lib/api";
import { formatDateRange } from "@/lib/format";
import { tournamentImages } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";

export function UpcomingTournaments({ tournaments, loading }: { tournaments: Tournament[]; loading: boolean }) {
  const upcoming = tournaments
    .filter((tournament) => tournament.status === "upcoming" || tournament.status === "live")
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 3);

  return (
    <section className="bg-mist py-20 lg:py-24" aria-labelledby="upcoming-tournaments">
      <Container>
        <SectionHeading
          id="upcoming-tournaments"
          eyebrow="Fixtures"
          title="Upcoming Tournaments"
          description="Register your team, follow the schedule and compete in professionally managed cricket events."
          action={
            <Link
              to="/tournaments"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        {loading ? (
          <div className="home-card-light flex items-center justify-center rounded-2xl p-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-500" />
            Loading tournaments…
          </div>
        ) : upcoming.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((tournament, index) => {
              const image = tournamentImages[tournament.slug];
              return (
                <article
                  key={tournament.id}
                  data-reveal
                  data-tilt
                  className="home-card-light home-tilt group flex flex-col overflow-hidden rounded-[20px]"
                >
                  <Link
                    to={`/tournaments/${tournament.slug}`}
                    className="relative block h-[174px] overflow-hidden bg-navy-950"
                    aria-label={`Open ${tournament.name}`}
                  >
                    {image ? (
                      <>
                        <img
                          src={image}
                          alt=""
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/45 to-transparent" />
                      </>
                    ) : (
                      <TournamentArt
                        variant={(["summer", "champions", "winter"] as const)[index % 3]}
                        className="h-full transition duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-[20px] font-bold leading-tight tracking-[-0.025em] text-navy-950">
                      <Link to={`/tournaments/${tournament.slug}`} className="transition hover:text-brand-700">
                        {tournament.name}
                      </Link>
                    </h3>
                    <ul className="mt-3 space-y-2 text-[12px] text-slate-500">
                      <li className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 shrink-0 text-green-sage" />
                        {tournament.durationLabel ?? formatDateRange(tournament.startDate, tournament.endDate)}
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-green-sage" />
                        {tournament.venueCity ?? tournament.groundName ?? "Venue TBA"}
                      </li>
                    </ul>
                    <Link
                      to={`/tournaments/${tournament.slug}`}
                      className={cn(buttonStyles({ size: "sm", className: "mt-5 w-fit px-4" }))}
                    >
                      Register Now
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="home-card-light rounded-2xl border-dashed p-10 text-center">
            <p className="font-display text-xl font-bold text-navy-950">No tournaments open yet</p>
            <p className="mt-1 text-sm text-slate-500">
              New competitions will appear here as soon as they are published.
            </p>
            <Link to="/tournaments" className={buttonStyles({ size: "sm", className: "mt-4" })}>
              View tournaments
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}
