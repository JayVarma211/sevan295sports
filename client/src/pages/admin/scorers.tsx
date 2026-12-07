import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CalendarDays, Loader2, Plus, ShieldCheck, Trash2, UserCog } from "lucide-react";
import { Link } from "react-router-dom";

import {
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
  adminTableHeadClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import {
  api,
  type AdminUser,
  type MatchSummary,
  type ScorerAssignment,
  type Tournament,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type Scope = "tournament" | "match";

export function AdminScorersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [assignments, setAssignments] = useState<ScorerAssignment[]>([]);
  const [userId, setUserId] = useState("");
  const [scope, setScope] = useState<Scope>("tournament");
  const [tournamentId, setTournamentId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    setError(null);
    Promise.all([api.users(token), api.tournaments(), api.matches(), api.scorerAssignments(token)])
      .then(([nextUsers, nextTournaments, nextMatches, nextAssignments]) => {
        if (!active) return;
        setUsers(nextUsers);
        setTournaments(nextTournaments);
        setMatches(nextMatches);
        setAssignments(nextAssignments);
        setUserId(
          (current) =>
            current || nextUsers.find((user) => user.roles.some((role) => role.key === "scorer"))?.id || "",
        );
        setTournamentId((current) => current || nextTournaments[0]?.id || "");
      })
      .catch(() => {
        if (!active) return;
        setUsers([]);
        setTournaments([]);
        setMatches([]);
        setAssignments([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, reloadKey]);

  const scorerUsers = useMemo(
    () => users.filter((user) => user.roles.some((role) => role.key === "scorer")),
    [users],
  );

  const submit = async () => {
    if (!token || !userId) return;
    if (scope === "tournament" && !tournamentId) return;
    if (scope === "match" && !matchId) return;
    setSaving(true);
    setError(null);
    try {
      await api.createScorerAssignment(token, {
        userId,
        ...(scope === "tournament" ? { tournamentId } : { matchId }),
      });
      setReloadKey((key) => key + 1);
      setMatchId("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to assign scorer.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (assignment: ScorerAssignment) => {
    if (!token) return;
    setDeletingId(assignment.id);
    setError(null);
    try {
      await api.deleteScorerAssignment(token, assignment.id);
      setAssignments((items) => items.filter((item) => item.id !== assignment.id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove assignment.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        eyebrow="Management"
        title="Scorer Access"
        description="Assign a Scorer to a tournament or a single match. Scorers only see matches they are assigned to."
        actions={
          <Link to="/admin/users" className={buttonStyles({ variant: "outline", size: "sm" })}>
            <ShieldCheck className="h-3.5 w-3.5" />
            Manage scorer role
          </Link>
        }
      />

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="font-semibold underline">
            Retry
          </button>
        </div>
      ) : null}

      {!loading && scorerUsers.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          <p className="inline-flex items-center gap-2 font-semibold">
            <UserCog className="h-4 w-4" />
            No user has the Scorer role yet
          </p>
          <p className="mt-1">Open Users & Roles, assign the Scorer role to a player, then come back here.</p>
          <Link to="/admin/users" className={buttonStyles({ size: "sm", className: "mt-3" })}>
            Open Users & Roles
          </Link>
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 xl:grid-cols-[0.85fr_1.4fr] xl:items-start">
        <section className={cn("p-5 sm:p-6", adminCardClass)}>
          <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold text-ink">
            <UserCog className="h-5 w-5 text-ink" />
            Assign scorer
          </h2>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="scorer-user" className={adminLabelClass}>
                Scorer user
              </label>
              <select
                id="scorer-user"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                className={adminFieldClass}
                disabled={loading || scorerUsers.length === 0}
              >
                <option value="">Select scorer</option>
                {scorerUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {user.email}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className={adminLabelClass}>Access scope</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {[
                  { value: "tournament", label: "Full tournament" },
                  { value: "match", label: "Single match" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setScope(item.value as Scope)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors",
                      scope === item.value
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-white text-ink-soft hover:border-ink hover:text-ink",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {scope === "tournament" ? (
              <div>
                <label htmlFor="scorer-tournament" className={adminLabelClass}>
                  Tournament
                </label>
                <select
                  id="scorer-tournament"
                  value={tournamentId}
                  onChange={(event) => setTournamentId(event.target.value)}
                  className={adminFieldClass}
                >
                  <option value="">Select tournament</option>
                  {tournaments.map((tournament) => (
                    <option key={tournament.id} value={tournament.id}>
                      {tournament.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-ink-soft">
                  Scorer can handle every match in this tournament.
                </p>
              </div>
            ) : (
              <div>
                <label htmlFor="scorer-match" className={adminLabelClass}>
                  Match
                </label>
                <select
                  id="scorer-match"
                  value={matchId}
                  onChange={(event) => setMatchId(event.target.value)}
                  className={adminFieldClass}
                >
                  <option value="">Select match</option>
                  {matches.map((match) => (
                    <option key={match.id} value={match.id}>
                      {match.title?.trim() || `${match.homeTeamName ?? "TBC"} vs ${match.awayTeamName ?? "TBC"}`}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-ink-soft">
                  Only one primary scorer can be assigned per match.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={submit}
              disabled={saving || !userId || (scope === "tournament" ? !tournamentId : !matchId)}
              className={buttonStyles({ size: "md", className: "w-full justify-center" })}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Assign access
            </button>
          </div>
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-ink">Current assignments</h2>
            <span className="text-xs font-semibold text-ink-soft tabular-nums">{assignments.length} total</span>
          </div>
          <div className={cn("overflow-hidden", adminCardClass)}>
            {loading ? (
              <div className="flex items-center justify-center p-12 text-sm text-ink-soft">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
                Loading assignments…
              </div>
            ) : assignments.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-display text-xl font-bold text-ink">No scorer assignments</p>
                <p className="mt-1 text-sm text-ink-soft">Assign a scorer to a tournament or match.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm md:min-w-[720px]">
                  <thead className={adminTableHeadClass}>
                    <tr>
                      <th className="px-5 py-3 font-semibold">Scorer</th>
                      <th className="px-3 py-3 font-semibold">Access</th>
                      <th className="hidden px-3 py-3 font-semibold md:table-cell">Assigned</th>
                      <th className="px-5 py-3 text-right font-semibold">Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map((assignment, index) => (
                      <tr
                        key={assignment.id}
                        className={cn(index > 0 && "border-t border-line", "transition-colors hover:bg-surface/60")}
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-ink">{assignment.userName}</p>
                          <p className="text-xs text-ink-soft">{assignment.userEmail}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
                            {assignment.tournamentId ? (
                              <CalendarDays className="h-3 w-3" />
                            ) : (
                              <UserCog className="h-3 w-3" />
                            )}
                            {assignment.tournamentId ? "Tournament" : "Match"}
                          </span>
                          <p className="mt-1 text-sm font-medium text-ink">
                            {assignment.tournamentName ??
                              assignment.matchTitle?.trim() ??
                              `${assignment.homeTeamName ?? "TBC"} vs ${assignment.awayTeamName ?? "TBC"}`}
                          </p>
                          {assignment.matchId && assignment.tournamentId ? null : assignment.matchNumber ? (
                            <p className="text-xs text-ink-soft">{assignment.matchNumber}</p>
                          ) : null}
                        </td>
                        <td className="hidden px-3 py-3.5 text-ink-soft tabular-nums md:table-cell">
                          {formatDateTime(assignment.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => remove(assignment)}
                            disabled={deletingId === assignment.id}
                            aria-label={`Remove ${assignment.userName}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            {deletingId === assignment.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
