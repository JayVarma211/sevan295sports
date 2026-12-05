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

import { api, type AdminStats, type MatchSummary } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

function statusBadge(status: string) {
  if (status === "live") return "bg-red-50 text-red-700 ring-red-200";
  if (status === "completed") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === "cancelled" || status === "postponed") return "bg-slate-100 text-slate-600 ring-slate-200";
  return "bg-flame-50 text-flame-800 ring-flame-200";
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
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!token) {
      setLoading(false);
      setError("Authentication required.");
      return;
    }
    setLoading(true);
    setError(null);
    Promise.all([api.adminStats(token), api.matches()])
      .then(([nextStats, nextMatches]) => {
        if (!active) return;
        setStatsData(nextStats);
        setMatches(nextMatches);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load admin metrics.");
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
      to: "/admin/tournaments",
    },
    {
      label: "Players",
      value: statsData?.players ?? 0,
      meta: "Registered profiles",
      to: "/admin/players",
    },
    {
      label: "Teams",
      value: statsData?.teams ?? 0,
      meta: "Active squads",
      to: "/admin/teams",
    },
    {
      label: "Matches",
      value: statsData?.matches ?? 0,
      meta: `${liveCount} live · ${upcomingCount} upcoming`,
      to: "/admin/matches",
    },
  ];

  const latestMatches = [...matches]
    .sort((a, b) => new Date(b.scheduledAt ?? 0).getTime() - new Date(a.scheduledAt ?? 0).getTime())
    .slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-[1480px] space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-navy-900 bg-[#07183a] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-medium text-flame-300">
            <span className="h-1.5 w-1.5 rounded-full bg-flame-400" />
            Control room · {user?.name ?? "Admin"}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Snapshot of tournaments, fixtures, teams and incoming inquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.08] px-4 text-xs font-semibold text-white transition-colors hover:bg-white/[0.14] disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </button>
          <Link
            to="/admin/matches"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-flame-400 px-4 text-xs font-semibold text-navy-950 transition-colors hover:bg-flame-300"
          >
            Manage fixtures
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-xl bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p className="font-semibold">Could not load dashboard metrics.</p>
          <p className="mt-1 text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-4 rounded-lg border border-red-300 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="grid divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0"
          >
            {stats.map((stat) => (
              <Link
                key={stat.label}
                to={stat.to}
                className="group flex flex-col justify-between p-5 transition-colors hover:bg-slate-50/80"
              >
                <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                <p className="mt-3 font-display text-3xl font-semibold leading-none tabular-nums tracking-[-0.02em] text-navy-950">
                  {stat.value}
                </p>
                <span className="mt-2 text-xs text-slate-500 group-hover:text-brand-700">
                  {stat.meta}
                </span>
              </Link>
            ))}
          </motion.div>

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-navy-950">
                    Latest matches
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">Recent and upcoming fixtures</p>
                </div>
                <Link
                  to="/admin/matches"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {latestMatches.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {latestMatches.map((match) => (
                    <div
                      key={match.id}
                      className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-950">
                          {match.homeTeamName ?? "TBC"} <span className="font-normal text-slate-400">vs</span>{" "}
                          {match.awayTeamName ?? "TBC"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {match.venueName ?? "Venue TBA"} · {match.format} · {formatDateTime(match.scheduledAt)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "w-fit shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1",
                          statusBadge(match.status),
                        )}
                      >
                        {titleCase(match.status)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="px-5 py-10 text-center text-sm text-slate-500">No matches yet.</p>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-navy-950">
                    Quick actions
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {statsData?.inquiries ?? 0} pending inquiries
                  </p>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.label}
                      to={action.to}
                      className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-brand-700" strokeWidth={1.6} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-navy-950">{action.label}</span>
                        <span className="block truncate text-xs text-slate-500">{action.description}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-700" />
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
