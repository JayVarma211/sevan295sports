import { useEffect, useMemo, useState } from "react";
import { Loader2, Play, Search, Target } from "lucide-react";
import { Link } from "react-router-dom";

import {
  AdminPageHeader,
  adminCardClass,
  adminFilterTabClass,
  adminSearchClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type MatchSummary } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AdminScoringPage() {
  const { token, user } = useAuth();
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const scorerOnly =
    Boolean(user?.roles.includes("scorer")) &&
    !user?.roles.some((role) => role === "super_admin" || role === "tournament_admin");

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    api
      .scoringMatches(token)
      .then((rows) => {
        if (active) setMatches(rows);
      })
      .catch(() => {
        if (active) setMatches([]);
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
        (statusFilter === "active"
          ? match.status === "live" || match.status === "upcoming"
          : match.status === statusFilter);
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
        eyebrow="Management"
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
              className={adminFilterTabClass(statusFilter === value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search match or team"
            className={adminSearchClass}
          />
        </div>
      </div>

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-ink-soft">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
            Loading matches…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-ink">No matches found</p>
            <p className="mt-2 text-sm text-ink-soft">
              {scorerOnly
                ? "No matches are assigned to you yet. Ask the superadmin to assign a tournament or match."
                : "Schedule a match with both teams assigned before scoring."}
            </p>
            {scorerOnly ? null : (
              <Link to="/admin/matches" className={buttonStyles({ size: "sm", className: "mt-4" })}>
                Open match schedule
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-line">
            {visible.map((match) => (
              <div
                key={match.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-surface/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {[match.homeTeamName, match.awayTeamName].filter(Boolean).join(" vs ")}
                    {match.venueName ? ` · ${match.venueName}` : ""} · {formatDateTime(match.scheduledAt)}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink-soft">
                    {match.currentRuns !== undefined || match.currentOvers ? (
                      <span className="font-semibold text-ink tabular-nums">
                        {match.currentRuns ?? 0}/{match.currentWickets ?? 0}{" "}
                        {match.currentOvers ? `(${match.currentOvers} ov)` : ""}
                      </span>
                    ) : null}
                    <span>Scorer: {match.primaryScorerName ?? "Unassigned"}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1",
                      match.status === "live"
                        ? "bg-red-50 text-red-700 ring-red-200"
                        : match.status === "completed"
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : "bg-accent/25 text-ink ring-accent/50",
                    )}
                  >
                    {titleCase(match.status)}
                  </span>
                  <Link
                    to={`/admin/scoring/${match.id}`}
                    className={buttonStyles({ size: "sm", className: "px-4" })}
                  >
                    <Play className="h-3.5 w-3.5" />
                    {match.status === "live"
                      ? "Resume scoring"
                      : match.status === "completed"
                        ? "View scorecard"
                        : "Start scoring"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
