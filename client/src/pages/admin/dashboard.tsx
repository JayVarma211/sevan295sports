import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  MessageSquare,
  Newspaper,
  RefreshCw,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { adminCardClass } from "@/components/admin/admin-ui";
import { adminButtonStyles as buttonStyles } from "@/components/admin/admin-ui";
import { api, type AdminStats, type MatchSummary } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "@/motion";

function statusTone(status: string) {
  if (status === "live") return "border-red-200 bg-red-50 text-red-700";
  if (status === "completed") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "cancelled" || status === "postponed") return "border-line bg-surface text-ink-soft";
  return "border-ink/15 bg-accent/25 text-ink";
}

const quickActions = [
  { label: "Tournaments", to: "/admin/tournaments", icon: Trophy, description: "Create and schedule tournaments" },
  { label: "Players", to: "/admin/players", icon: UserRound, description: "Manage player profiles" },
  { label: "Teams", to: "/admin/teams", icon: Users, description: "Manage teams and squads" },
  { label: "Matches & Schedule", to: "/admin/matches", icon: CalendarDays, description: "Fixtures, venues and results" },
  { label: "News & Events", to: "/admin/news", icon: Newspaper, description: "Publish updates and events" },
  { label: "Contact Inquiries", to: "/admin/inquiries", icon: MessageSquare, description: "Review submitted messages" },
];

export function AdminDashboardPage() {
  const { user, token } = useAuth();
  const [statsData, setStatsData] = useState<AdminStats | null>(null);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([api.adminStats(token).catch(() => null), api.matches().catch(() => [])])
      .then(([nextStats, nextMatches]) => {
        if (!active) return;
        setStatsData(nextStats);
        setMatches(nextMatches);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey, token]);

  const liveCount = matches.filter((match) => match.status === "live").length;
  const upcomingCount = matches.filter((match) => match.status === "upcoming" || match.status === "scheduled").length;

  const stats = [
    {
      label: "Tournaments",
      value: statsData?.tournaments ?? 0,
      meta: "Active and archived",
      icon: Trophy,
      to: "/admin/tournaments",
    },
    {
      label: "Players",
      value: statsData?.players ?? 0,
      meta: "Registered profiles",
      icon: UserRound,
      to: "/admin/players",
    },
    {
      label: "Teams",
      value: statsData?.teams ?? 0,
      meta: "Active squads",
      icon: Users,
      to: "/admin/teams",
    },
    {
      label: "Matches",
      value: statsData?.matches ?? 0,
      meta: `${liveCount} live · ${upcomingCount} upcoming`,
      icon: CalendarDays,
      to: "/admin/matches",
    },
  ];

  const latestMatches = [...matches]
    .sort((a, b) => new Date(b.scheduledAt ?? 0).getTime() - new Date(a.scheduledAt ?? 0).getTime())
    .slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-[1480px] space-y-6">
      <div className="flex flex-col gap-5 rounded-xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-medium text-accent">
            Control room · {user?.name ?? "Admin"}
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-4xl">
            Platform overview
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/70">
            Snapshot of tournaments, fixtures, teams, and incoming inquiries across ACTICOS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
            className={buttonStyles({ variant: "outline-dark", size: "md" })}
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh
          </button>
          <Link to="/admin/matches" className={buttonStyles({ variant: "accent", size: "md" })}>
            Manage fixtures
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className={cn("grid grid-cols-2 lg:grid-cols-4", adminCardClass)}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-32 animate-pulse bg-surface/60" />
          ))}
        </div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
            className={cn("grid grid-cols-2 lg:grid-cols-4", adminCardClass)}
          >
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.label}
                  to={stat.to}
                  className="group flex flex-col justify-between p-4 transition-colors hover:bg-surface/60 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink text-accent">
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <ArrowRight className="h-4 w-4 text-ink-soft/40 transition-colors group-hover:text-ink" />
                  </div>
                  <div className="mt-5">
                    <p className="tabular-nums font-display text-2xl font-semibold leading-none text-ink sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-xs font-medium text-ink">
                      {stat.label}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">{stat.meta}</p>
                  </div>
                </Link>
              );
            })}
          </motion.div>

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className={cn(adminCardClass, "overflow-hidden")}>
              <div className="flex items-center justify-between gap-3 px-6 pb-2 pt-5">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Latest matches
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-soft">Recent and upcoming fixtures</p>
                </div>
                <Link to="/admin/matches" className={buttonStyles({ size: "sm" })}>
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {latestMatches.length > 0 ? (
                <div>
                  {latestMatches.map((match) => (
                    <div
                      key={match.id}
                      className="flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-surface/60 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {match.homeTeamName ?? "TBC"} <span className="font-normal text-ink-soft">vs</span>{" "}
                          {match.awayTeamName ?? "TBC"}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {match.venueName ?? "Venue TBA"} · {match.format} · {formatDateTime(match.scheduledAt)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "w-fit shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          statusTone(match.status),
                        )}
                      >
                        {titleCase(match.status)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-6 py-12 text-center">
                  <p className="font-display text-lg font-semibold text-ink">No matches scheduled yet</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    Schedule fixtures in Matches &amp; Schedule to monitor live action here.
                  </p>
                </div>
              )}
            </div>

            <div className={cn(adminCardClass, "overflow-hidden")}>
              <div className="flex items-center justify-between gap-3 px-6 pb-2 pt-5">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Quick actions
                  </h2>
                  <p className="tabular-nums mt-0.5 text-xs text-ink-soft">
                    {statsData?.inquiries ?? 0} pending inquiries
                  </p>
                </div>
              </div>
              <div>
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.label}
                      to={action.to}
                      className="group flex items-center gap-3.5 px-6 py-3.5 transition-colors hover:bg-surface"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface text-ink transition-colors group-hover:bg-ink group-hover:text-accent">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{action.label}</span>
                        <span className="block truncate text-xs text-ink-soft">{action.description}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft/50 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
