import { useEffect, useState } from "react";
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
  if (status === "live") return "bg-red-50 text-red-600 ring-red-200";
  if (status === "completed") return "bg-emerald-50 text-emerald-600 ring-emerald-200";
  if (status === "cancelled" || status === "postponed") return "bg-slate-100 text-slate-500 ring-slate-200";
  return "bg-flame-50 text-flame-700 ring-flame-200";
}

const quickActions = [
  { label: "Tournaments", to: "/admin/tournaments", icon: Trophy, description: "Create and schedule tournaments." },
  { label: "Players", to: "/admin/players", icon: UserRound, description: "Manage player profiles." },
  { label: "Teams", to: "/admin/teams", icon: Users, description: "Manage teams and squads." },
  { label: "Matches & Schedule", to: "/admin/matches", icon: CalendarDays, description: "Fixtures, venues and results." },
  { label: "News & Events", to: "/admin/news", icon: Newspaper, description: "Publish updates and events." },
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

  const stats = [
    { label: "Total players", value: statsData?.players ?? 0, icon: UserRound, tone: "bg-flame-50 text-flame-600 ring-flame-200" },
    { label: "Total teams", value: statsData?.teams ?? 0, icon: Users, tone: "bg-sky-50 text-sky-600 ring-sky-200" },
    { label: "Total matches", value: statsData?.matches ?? 0, icon: CalendarDays, tone: "bg-emerald-50 text-emerald-600 ring-emerald-200" },
    { label: "Tournaments", value: statsData?.tournaments ?? 0, icon: Trophy, tone: "bg-amber-50 text-amber-600 ring-amber-200" },
    { label: "Contact inquiries", value: statsData?.inquiries ?? 0, icon: MessageSquare, tone: "bg-violet-50 text-violet-600 ring-violet-200" },
  ];

  const latestMatches = [...matches]
    .sort((a, b) => new Date(b.scheduledAt ?? 0).getTime() - new Date(a.scheduledAt ?? 0).getTime())
    .slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-flame-600">Control room</p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-none text-navy-900 sm:text-5xl">Admin Dashboard</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            Overview of the ACTICOS Sports and Events platform metrics and management console.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-navy-200 bg-white px-3.5 text-xs font-semibold text-navy-700 transition hover:border-flame-300 hover:text-flame-700 disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </button>
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-navy-200 bg-white px-3.5 text-xs font-semibold text-navy-700 transition hover:border-flame-300 hover:text-flame-700"
          >
            View public site
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-40 animate-pulse rounded-2xl border border-navy-100 bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p className="font-semibold">Could not load dashboard metrics.</p>
          <p className="mt-1 text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-4 rounded-lg border border-red-300 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="group rounded-2xl border border-navy-100 bg-white p-5 shadow-[0_12px_30px_-24px_rgba(13,27,58,0.4)] transition duration-200 hover:-translate-y-0.5 hover:border-flame-200 hover:shadow-lg"
                >
                  <span className={cn("grid h-11 w-11 place-items-center rounded-xl ring-1", stat.tone)}>
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
                  <p className="mt-1.5 font-display text-4xl font-extrabold leading-none text-navy-900">{stat.value}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-500">Quick actions</h2>
              <span className="text-[11px] text-slate-400">Welcome back, {user?.name ?? "Admin"}</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    to={action.to}
                    className="group flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-[0_12px_30px_-24px_rgba(13,27,58,0.4)] transition duration-200 hover:-translate-y-0.5 hover:border-flame-200 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-flame-50 text-flame-600 ring-1 ring-flame-200">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-flame-600" />
                    </div>
                    <p className="mt-5 font-display text-lg font-bold leading-tight text-navy-900">{action.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{action.description}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-navy-100 bg-white shadow-[0_12px_30px_-24px_rgba(13,27,58,0.4)]">
            <div className="flex items-center justify-between gap-3 border-b border-navy-100 px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-bold text-navy-900">Latest matches</h2>
                <p className="mt-0.5 text-xs text-slate-500">Recent fixtures across every tournament.</p>
              </div>
              <Link to="/admin/matches" className="inline-flex items-center gap-1 text-xs font-semibold text-flame-600 transition hover:text-flame-700">
                Manage matches
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {latestMatches.length > 0 ? (
              <div className="divide-y divide-navy-50">
                {latestMatches.map((match) => (
                  <div key={match.id} className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {match.homeTeamName ?? "TBC"} <span className="text-slate-400">vs</span> {match.awayTeamName ?? "TBC"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {match.venueName ?? "Venue TBA"} · {match.format} · {formatDateTime(match.scheduledAt)}
                      </p>
                    </div>
                    <span className={cn("w-fit shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1", statusBadge(match.status))}>
                      {titleCase(match.status)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-8 text-sm text-slate-500">No matches yet.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
