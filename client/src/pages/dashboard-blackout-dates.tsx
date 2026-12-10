import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, CalendarOff, Loader2, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { PageHero } from "@/components/layout/page-hero";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SkeletonBlock } from "@/components/ui/states";
import { api, type BlackoutDate, type Team as ApiTeam } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function todayKey(): string {
  const now = new Date();
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function DashboardBlackoutDatesPage() {
  const { user, token } = useAuth();
  const [teams, setTeams] = useState<ApiTeam[]>([]);
  const [blackouts, setBlackouts] = useState<Record<string, BlackoutDate[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [teamId, setTeamId] = useState("");
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const minDate = todayKey();

  useEffect(() => {
    let active = true;
    if (!token || !user) return;

    setLoading(true);
    setError(null);

    api
      .teams()
      .then(async (nextTeams) => {
        if (!active) return;
        const captainTeams = nextTeams.filter(
          (team) => team.captainName && team.captainName.trim().toLowerCase() === user.name.trim().toLowerCase(),
        );
        setTeams(captainTeams);

        const entries = await Promise.all(
          captainTeams.map(
            async (team) => [team.id, await api.teamBlackoutDates(token, team.id).catch(() => [])] as const,
          ),
        );
        if (!active) return;
        setBlackouts(Object.fromEntries(entries));
        setTeamId((current) => (current && captainTeams.some((team) => team.id === current) ? current : captainTeams[0]?.id ?? ""));
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load your blackout dates.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, user, reloadKey]);

  const selectedTeam = useMemo(() => teams.find((team) => team.id === teamId) ?? null, [teamId, teams]);
  const totalDates = useMemo(
    () => Object.values(blackouts).reduce((sum, rows) => sum + rows.length, 0),
    [blackouts],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !teamId) return;
    if (!date) {
      setFormError("Choose a date you cannot play on.");
      return;
    }
    if (date < minDate) {
      setFormError("Blackout dates must be today or later.");
      return;
    }
    if (blackouts[teamId]?.some((row) => row.date === date)) {
      setFormError("This date is already marked as a blackout date.");
      return;
    }

    setSaving(true);
    setFormError(null);
    setNotice(null);
    try {
      await api.addBlackoutDate(token, teamId, { date, reason: reason.trim() || undefined });
      setNotice(`${selectedTeam?.name ?? "Your team"} cannot play on ${formatDate(date)}.`);
      setDate("");
      setReason("");
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to add the blackout date.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (teamIdForRow: string, row: BlackoutDate) => {
    if (!token) return;
    if (!window.confirm(`Remove ${formatDate(row.date)} from the blackout dates?`)) return;
    setDeletingId(row.id);
    setFormError(null);
    setNotice(null);
    try {
      await api.deleteBlackoutDate(token, teamIdForRow, row.id);
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to remove the blackout date.");
    } finally {
      setDeletingId(null);
    }
  };

  if (!user) return null;

  return (
    <>
      <PageHero
        eyebrow="Captain dashboard"
        title="Blackout Dates"
        description="Mark the dates your team cannot play on. The tournament admin sees a conflict warning when scheduling your team on one of these dates."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "My Dashboard", to: "/dashboard" }, { label: "Blackout dates" }]}
      />
      <DashboardNav />

      <section className="bg-surface py-12 lg:py-16">
        <Container className="max-w-5xl">
          {loading ? (
            <div className="space-y-4">
              <SkeletonBlock className="h-28" />
              <SkeletonBlock className="h-64" />
            </div>
          ) : error ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Could not load your blackout dates.</p>
                <p className="mt-1">{error}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className={buttonStyles({ size: "sm", className: "mt-3" })}
                >
                  Try again
                </button>
              </div>
            </div>
          ) : teams.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink text-accent">
                <CalendarOff className="h-6 w-6" />
              </span>
              <p className="mt-4 font-display text-xl font-bold text-ink">You are not a team captain yet</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">
                Blackout dates can be managed by the captain of a team. Ask your tournament admin to assign you as
                captain, or create your own squad by joining a tournament as a captain.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link to="/dashboard" className={buttonStyles({ variant: "outline", size: "sm" })}>
                  Back to dashboard
                </Link>
                <Link to="/tournaments" className={buttonStyles({ size: "sm" })}>
                  Browse tournaments
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4 rounded-2xl border border-ink/15 bg-accent/25 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-accent">
                    <ShieldAlert className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold leading-tight text-ink">
                      {totalDates} blackout {totalDates === 1 ? "date" : "dates"} saved
                    </p>
                    <p className="mt-0.5 text-sm text-ink-soft">
                      If the admin schedules a match on one of these dates, the schedule is flagged with a{" "}
                      <strong className="text-ink">blackout date warning</strong> for both the team and the admin.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
                <div className="space-y-5">
                  {teams.map((team) => {
                    const rows = blackouts[team.id] ?? [];
                    return (
                      <div key={team.id} className="overflow-hidden rounded-2xl border border-line bg-white">
                        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                          <div className="min-w-0">
                            <p className="truncate font-display text-xl font-bold text-ink">{team.name}</p>
                            <p className="text-xs text-ink-soft">
                              {team.city} · {rows.length} {rows.length === 1 ? "date blocked" : "dates blocked"}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full border border-ink/15 bg-accent/25 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
                            Captain
                          </span>
                        </div>

                        {rows.length === 0 ? (
                          <div className="px-5 py-8 text-center text-sm text-ink-soft">
                            No dates blocked yet. Add a date using the form so the admin knows when your team is
                            unavailable.
                          </div>
                        ) : (
                          <ul className="divide-y divide-line">
                            {rows.map((row) => (
                              <li key={row.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                                <div className="min-w-0">
                                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                                    <CalendarOff className="h-4 w-4 text-red-500" />
                                    {formatDate(row.date)}
                                  </p>
                                  {row.reason ? (
                                    <p className="mt-0.5 pl-6 text-xs text-ink-soft">{row.reason}</p>
                                  ) : null}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(team.id, row)}
                                  disabled={deletingId === row.id}
                                  aria-label={`Remove blackout date ${row.date}`}
                                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                >
                                  {deletingId === row.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24">
                  <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold text-ink">
                    <Plus className="h-5 w-5 text-ink" />
                    Add a blackout date
                  </h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    Select a date your team cannot play. You can add as many dates as you need.
                  </p>

                  {formError ? (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {formError}
                    </div>
                  ) : null}
                  {notice ? (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                      {notice}
                    </div>
                  ) : null}

                  <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                    {teams.length > 1 ? (
                      <div>
                        <label htmlFor="bd-team" className="mb-1.5 block text-xs font-bold text-ink">
                          Team
                        </label>
                        <select
                          id="bd-team"
                          value={teamId}
                          onChange={(event) => setTeamId(event.target.value)}
                          className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-ink focus:bg-white"
                        >
                          {teams.map((team) => (
                            <option key={team.id} value={team.id}>
                              {team.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}

                    <div>
                      <label htmlFor="bd-date" className="mb-1.5 block text-xs font-bold text-ink">
                        Date *
                      </label>
                      <input
                        id="bd-date"
                        type="date"
                        required
                        min={minDate}
                        value={date}
                        onChange={(event) => {
                          setDate(event.target.value);
                          setFormError(null);
                          setNotice(null);
                        }}
                        className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-ink focus:bg-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="bd-reason" className="mb-1.5 block text-xs font-bold text-ink">
                        Reason (optional)
                      </label>
                      <input
                        id="bd-reason"
                        value={reason}
                        maxLength={200}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="e.g. Corporate event, travel, exam…"
                        className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-ink focus:bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving || !teamId}
                      className={buttonStyles({ size: "md", className: cn("w-full justify-center") })}
                    >
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      {saving ? "Saving…" : "Add blackout date"}
                    </button>
                  </form>

                  <p className="mt-4 border-t border-line pt-4 text-xs text-ink-soft">
                    Tip: you can only block your own team&apos;s dates. All blocked dates are visible to the tournament
                    admin while building the schedule.
                  </p>
                </div>
              </div>
            </>
          )}
        </Container>
      </section>
    </>
  );
}
