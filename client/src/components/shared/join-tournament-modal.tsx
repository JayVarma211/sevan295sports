import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, Crown, Loader2, Trophy, Upload, Users, X } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import { api, type Team, type Tournament, type TournamentTeam } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface JoinTournamentModalProps {
  open: boolean;
  onClose: () => void;
  /** When provided, pre-selects this tournament and uses its teams list. */
  tournament?: {
    id: string;
    slug: string;
    name: string;
    teams?: TournamentTeam[];
  } | null;
  /** Tournament IDs the user is already registered in (excluded from selection). */
  excludeTournamentIds?: string[];
  onSuccess?: (result: { role: "captain" | "player"; team: Team; tournamentId: string }) => void;
}

export function JoinTournamentModal({
  open,
  onClose,
  tournament: initialTournament,
  excludeTournamentIds = [],
  onSuccess,
}: JoinTournamentModalProps) {
  const { token } = useAuth();
  const [role, setRole] = useState<"captain" | "player">("captain");
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(initialTournament?.slug ?? "");
  const [availableTeams, setAvailableTeams] = useState<TournamentTeam[]>(initialTournament?.teams ?? []);
  const [loadingTeams, setLoadingTeams] = useState(false);

  // Captain fields
  const [teamName, setTeamName] = useState("");
  const [teamCity, setTeamCity] = useState("");
  const [teamPhotoUrl, setTeamPhotoUrl] = useState<string | null>(null);

  // Player fields
  const [selectedTeamId, setSelectedTeamId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccessMessage(null);
    if (initialTournament) {
      setSelectedSlug(initialTournament.slug);
      setAvailableTeams(initialTournament.teams ?? []);
    } else {
      api
        .tournaments()
        .then((list) => {
          const excluded = new Set(excludeTournamentIds);
          const openList = list.filter(
            (t) => t.status !== "completed" && t.status !== "cancelled" && !excluded.has(t.id),
          );
          setTournaments(openList);
          if (openList.length > 0 && (!selectedSlug || !openList.some((t) => t.slug === selectedSlug))) {
            setSelectedSlug(openList[0].slug);
          }
        })
        .catch(() => undefined);
    }
  }, [open, initialTournament]);

  useEffect(() => {
    if (!open || !selectedSlug) return;
    if (initialTournament && initialTournament.slug === selectedSlug && initialTournament.teams) {
      setAvailableTeams(initialTournament.teams);
      return;
    }
    setLoadingTeams(true);
    api
      .tournament(selectedSlug)
      .then((detail) => {
        setAvailableTeams(detail.teams ?? []);
      })
      .catch(() => setAvailableTeams([]))
      .finally(() => setLoadingTeams(false));
  }, [open, selectedSlug, initialTournament]);

  if (!open) return null;

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError("Team photo must be under 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setTeamPhotoUrl(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) {
      setError("Please sign in first.");
      return;
    }
    if (!selectedSlug) {
      setError("Please select a tournament.");
      return;
    }
    if (role === "captain" && teamName.trim().length < 2) {
      setError("Please enter a team name (at least 2 characters).");
      return;
    }
    if (role === "player" && !selectedTeamId) {
      setError("Please select a team to join.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await api.joinTournament(
        token,
        selectedSlug,
        role === "captain"
          ? {
              role: "captain",
              teamName: teamName.trim(),
              teamPhotoUrl,
              city: teamCity.trim() || undefined,
            }
          : {
              role: "player",
              teamId: selectedTeamId,
            },
      );
      setSuccessMessage("Registered successfully!");
      onSuccess?.(result);
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to join tournament.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-navy-950/10">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
              <Trophy className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-navy-900">Join Tournament</h2>
              <p className="text-xs text-slate-500">
                {initialTournament ? initialTournament.name : "Choose a tournament and your role"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {!initialTournament ? (
            <div>
              <label htmlFor="join-tournament-select" className="block text-xs font-semibold text-navy-800">
                Select Tournament
              </label>
              <select
                id="join-tournament-select"
                value={selectedSlug}
                onChange={(e) => {
                  setSelectedSlug(e.target.value);
                  setSelectedTeamId("");
                }}
                className="mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
              >
                {tournaments.length === 0 ? (
                  <option value="">No open tournaments available</option>
                ) : (
                  tournaments.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {t.name} ({t.format})
                    </option>
                  ))
                )}
              </select>
            </div>
          ) : null}

          <div>
            <span className="block text-xs font-semibold text-navy-800">Join as</span>
            <div className="mt-1.5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setRole("captain");
                  setError(null);
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition",
                  role === "captain"
                    ? "border-flame-500 bg-flame-50/70 text-navy-950 ring-2 ring-flame-100"
                    : "border-navy-200 bg-white text-slate-600 hover:border-navy-300",
                )}
              >
                <Crown className={cn("h-4 w-4 shrink-0", role === "captain" ? "text-flame-600" : "text-slate-400")} />
                <div>
                  <p className="leading-tight">Captain</p>
                  <p className="text-[11px] font-normal text-slate-500">Create a new team</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRole("player");
                  setError(null);
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition",
                  role === "player"
                    ? "border-flame-500 bg-flame-50/70 text-navy-950 ring-2 ring-flame-100"
                    : "border-navy-200 bg-white text-slate-600 hover:border-navy-300",
                )}
              >
                <Users className={cn("h-4 w-4 shrink-0", role === "player" ? "text-flame-600" : "text-slate-400")} />
                <div>
                  <p className="leading-tight">Player</p>
                  <p className="text-[11px] font-normal text-slate-500">Join an existing team</p>
                </div>
              </button>
            </div>
          </div>

          {role === "captain" ? (
            <div className="space-y-3.5">
              <div>
                <label htmlFor="captain-team-name" className="block text-xs font-semibold text-navy-800">
                  Team Name <span className="text-flame-600">*</span>
                </label>
                <input
                  id="captain-team-name"
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Mumbai Strikers"
                  className="mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
                />
              </div>

              <div>
                <label htmlFor="captain-team-city" className="block text-xs font-semibold text-navy-800">
                  City (optional)
                </label>
                <input
                  id="captain-team-city"
                  type="text"
                  value={teamCity}
                  onChange={(e) => setTeamCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-800">Team Photo / Logo</label>
                <div className="mt-1.5 flex items-center gap-3">
                  {teamPhotoUrl ? (
                    <img
                      src={teamPhotoUrl}
                      alt="Team preview"
                      className="h-14 w-14 rounded-xl object-cover ring-1 ring-navy-200"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-dashed border-navy-200 bg-navy-50 text-slate-400">
                      <Upload className="h-5 w-5" />
                    </div>
                  )}
                  <label className="cursor-pointer rounded-xl border border-navy-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-800 transition hover:bg-navy-50">
                    {teamPhotoUrl ? "Change photo" : "Upload team photo"}
                    <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="player-team-select" className="block text-xs font-semibold text-navy-800">
                Select Team <span className="text-flame-600">*</span>
              </label>
              {loadingTeams ? (
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Loading teams...
                </div>
              ) : availableTeams.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-navy-200 bg-navy-50/50 p-3 text-xs text-slate-600">
                  No teams have joined this tournament yet. You can switch to <strong>Captain</strong> to create the first team!
                </p>
              ) : (
                <select
                  id="player-team-select"
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
                >
                  <option value="">Choose a team...</option>
                  {availableTeams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name} {team.city ? `(${team.city})` : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
          {successMessage ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              {successMessage ? "Done" : "Cancel"}
            </button>
            {!successMessage ? (
              <button
                type="submit"
                disabled={submitting || (role === "player" && availableTeams.length === 0)}
                className={buttonStyles({ size: "md", className: "px-5" })}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {role === "captain" ? "Create Team & Join" : "Join Team"}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}
