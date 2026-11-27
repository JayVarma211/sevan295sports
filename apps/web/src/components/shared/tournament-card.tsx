import { ArrowRight, CalendarDays, MapPin, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { TournamentArt } from "@/components/home/tournament-art";
import { buttonStyles } from "@/components/ui/button";
import type { Tournament } from "@/lib/site-data";
import { cn } from "@/lib/utils";

const statusStyles: Record<Tournament["status"], string> = {
  Live: "bg-red-500/90 text-white",
  Upcoming: "bg-flame-500/90 text-white",
  Completed: "bg-navy-900/85 text-white",
};

export function TournamentCard({ tournament, className }: { tournament: Tournament; className?: string }) {
  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_-18px_rgba(13,27,58,0.35)] ring-1 ring-navy-950/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(13,27,58,0.5)]",
        className,
      )}
    >
      <div className="relative">
        <TournamentArt variant={tournament.art} className="transition duration-500 group-hover:scale-[1.03]" />
        <span
          className={cn(
            "absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur",
            statusStyles[tournament.status],
          )}
        >
          {tournament.status === "Live" ? (
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden />
          ) : null}
          {tournament.status}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-[21px] font-bold leading-tight text-navy-900">
          <Link to={`/tournaments/${tournament.slug}`} className="transition hover:text-flame-600">
            {tournament.name}
          </Link>
        </h3>
        <ul className="mt-2.5 space-y-1.5 text-[13px] text-slate-600">
          <li className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-navy-400" />
            {tournament.dateRange}
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-navy-400" />
            {tournament.city}
          </li>
          <li className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-navy-400" />
            {tournament.teams} teams · {tournament.format}
          </li>
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy-700">
            <Trophy className="h-4 w-4 text-flame-500" />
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
