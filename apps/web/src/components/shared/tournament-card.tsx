import { ArrowRight, CalendarDays, MapPin, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { TournamentArt } from "@/components/home/tournament-art";
import { buttonStyles } from "@/components/ui/button";
import type { Tournament } from "@/lib/site-data";
import { tournamentImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";

const statusStyles: Record<Tournament["status"], string> = {
  Live: "bg-flame-500 text-navy-950",
  Upcoming: "bg-brand-500 text-white",
  Completed: "bg-navy-900/85 text-white",
};

export function TournamentCard({ tournament, className }: { tournament: Tournament; className?: string }) {
  const image = tournament.imageUrl ?? tournamentImage(tournament.slug);
  return (
    <article
      data-tilt
      className={cn("home-card-light home-tilt group flex flex-col overflow-hidden rounded-2xl", className)}
    >
      <div className="relative h-[160px] overflow-hidden bg-navy-950">
        {image ? (
          <>
            <img
              src={image}
              alt=""
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent" />
          </>
        ) : (
          <TournamentArt variant={tournament.art} className="h-full transition duration-500 group-hover:scale-[1.03]" />
        )}
        <span
          className={cn(
            "absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur",
            statusStyles[tournament.status],
          )}
        >
          {tournament.status === "Live" ? (
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-navy-950/60" aria-hidden />
          ) : null}
          {tournament.status}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[20px] font-bold leading-tight tracking-[-0.025em] text-navy-950">
          <Link to={`/tournaments/${tournament.slug}`} className="transition hover:text-brand-700">
            {tournament.name}
          </Link>
        </h3>
        <ul className="mt-3 space-y-2 text-[12px] text-slate-500">
          <li className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-green-sage" />
            {tournament.dateRange}
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-green-sage" />
            {tournament.city}
          </li>
          <li className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-green-sage" />
            {tournament.teams} teams · {tournament.format}
          </li>
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy-700">
            <Trophy className="h-4 w-4 text-brand-600" />
            {tournament.prize}
          </span>
          <Link to={`/tournaments/${tournament.slug}`} className={buttonStyles({ size: "sm", className: "px-4" })}>
            View
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
