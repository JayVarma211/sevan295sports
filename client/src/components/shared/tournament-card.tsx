import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import type { Tournament } from "@/lib/site-data";
import { DEFAULT_TOURNAMENT_IMAGE, tournamentImage } from "@/lib/tournament-images";
import { cn } from "@/lib/utils";

const statusStyles: Record<Tournament["status"], string> = {
  Live: "bg-red-500 text-white",
  Upcoming: "bg-flame-400 text-navy-950",
  Completed: "bg-slate-700 text-white",
};

export function TournamentCard({ tournament, className }: { tournament: Tournament; className?: string }) {
  const resolvedImage = tournament.imageUrl || tournamentImage(tournament.slug, tournament.name);
  const [src, setSrc] = useState(resolvedImage);

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-navy-800 bg-navy-950 text-white shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-elevated)]",
        className,
      )}
    >
      <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider",
              statusStyles[tournament.status],
            )}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            {tournament.status}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-4 sm:gap-5">
          <Link
            to={`/tournaments/${tournament.slug}`}
            className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-flame-400 bg-navy-900 sm:h-24 sm:w-24"
            aria-label={`Open ${tournament.name}`}
          >
            <img
              src={src}
              alt={tournament.name}
              loading="lazy"
              onError={() => {
                if (src !== DEFAULT_TOURNAMENT_IMAGE) setSrc(DEFAULT_TOURNAMENT_IMAGE);
              }}
              className="h-full w-full object-cover"
            />
          </Link>

          <div className="min-w-0 flex-1 border-l border-white/15 pl-4 sm:pl-5">
            <h3 className="font-display text-lg font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-xl">
              <Link to={`/tournaments/${tournament.slug}`} className="transition hover:text-flame-400">
                {tournament.name}
              </Link>
            </h3>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-flame-400" />
                {tournament.dateRange}
              </span>
              <span className="text-white/25">|</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-flame-400" />
                {tournament.city}
              </span>
            </div>

            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Users className="h-3.5 w-3.5 text-flame-400" />
              {tournament.teams} teams · {tournament.format}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 shrink-0 text-flame-400" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Prize Pool</p>
              <p className="font-display text-base font-extrabold leading-tight text-white tabular-nums">
                {tournament.prize}
              </p>
            </div>
          </div>

          <Link
            to={`/tournaments/${tournament.slug}`}
            className={buttonStyles({ size: "sm", className: "rounded-full px-5" })}
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
