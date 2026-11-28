import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, Play, Search, Target } from "lucide-react";
import { Link } from "react-router-dom";

import { AdminPageHeader, adminCardClass, adminFieldClass } from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type MatchSummary } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AdminScoringPage() {
  const { token, user } = useAuth();
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const scorerOnly =
    Boolean(user?.roles.includes("scorer")) &&
    !user?.roles.some((role) => role === "super_admin" || role === "tournament_admin");

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    setError(null);
    api
      .scoringMatches(token)
      .then((rows) => {
        if (active) setMatches(rows);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load matches.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return matches.filter((match) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? match.status === "live" || match.status === "upcoming" : match.status === statusFilter);
      const matchesQuery =
        !term ||
        (match.title ?? "").toLowerCase().includes(term) ||
        (match.homeTeamName ?? "").toLowerCase().includes(term) ||
        (match.awayTeamName ?? "").toLowerCase().includes(term) ||
        (match.venueName ?? "").toLowerCase().includes(term);
      return matchesStatus && matchesQuery;
    });
  }, [matches, query, statusFilter]);

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Scoring Console"
        description="Open a match, set the toss and record every ball live."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
            <Target className="h-3.5 w-3.5" />
            Live scoring access
          </span>
        }
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            ["active", "Active"],
            ["all", "All"],
            ["completed", "Completed"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                statusFilter === value ? "bg-navy-900 text-white shadow-sm" : "bg-white text-navy-600 ring-1 ring-navy-100 hover:bg-navy-50",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search match or team" className={adminFieldClass.replace("h-11", "h-11 pl-10 pr-4")} />
        </div>
      </div>

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading matches…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">No matches found</p>
            <p className="mt-2 text-sm text-slate-500">
              {scorerOnly
                ? "No matches are assigned to you yet. Ask the superadmin to assign a tournament or match."
                : "Schedule a match with both teams assigned before scoring."}
            </p>
            {scorerOnly ? null : (
              <Link to="/admin/matches" className={buttonStyles({ size: "sm", className: "mt-4" })}>Open match schedule</Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-navy-50">
            {visible.map((match) => (
              <div key={match.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-navy-900">
                      {match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}
                    </p>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                        match.status === "live" ? "bg-red-50 text-red-600" : match.status === "completed" ? "bg-emerald-50 text-emerald-600" : "bg-flame-50 text-flame-700",
                      )}
                    >
                      {titleCase(match.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {[match.homeTeamName, match.awayTeamName].filter(Boolean).join(" vs ")}
                    {match.venueName ? ` · ${match.venueName}` : ""} · {formatDateTime(match.scheduledAt)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    {match.currentRuns !== undefined || match.currentOvers ? (
                      <span className="rounded-full bg-navy-50 px-2 py-1 font-semibold text-navy-700">
                        {match.currentRuns ?? 0}/{match.currentWickets ?? 0} {match.currentOvers ? `(${match.currentOvers} ov)` : ""}
                      </span>
                    ) : null}
                    <span className="rounded-full bg-white px-2 py-1 text-slate-500 ring-1 ring-navy-100">
                      Scorer: {match.primaryScorerName ?? "Unassigned"}
                    </span>
                  </div>
                </div>
                <Link to={`/admin/scoring/${match.id}`} className={buttonStyles({ size: "sm", className: "shrink-0 px-4" })}>
                  <Play className="h-3.5 w-3.5" />
                  {match.status === "live" ? "Resume scoring" : match.status === "completed" ? "View scorecard" : "Start scoring"}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
