import type { SealedLiveQuery } from "@neon/realtime/client";

const DEFAULT_API = import.meta.env.PROD ? "" : "http://localhost:8790";

export const API_BASE = (import.meta.env.VITE_API_URL ?? DEFAULT_API).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
};

const API_RECHECK_MS = 30_000;
let apiReachableUntil = 0;
let apiProbe: Promise<boolean> | null = null;

async function ensureApiReachable(): Promise<boolean> {
  if (Date.now() < apiReachableUntil) return true;
  if (!apiProbe) {
    apiProbe = (async () => {
      try {
        const response = await fetch(`${API_BASE}/api/health`, { cache: "no-store" });
        if (!response.ok) return false;
        apiReachableUntil = Date.now() + API_RECHECK_MS;
        return true;
      } catch {
        apiReachableUntil = 0;
        return false;
      } finally {
        apiProbe = null;
      }
    })();
  }
  return apiProbe;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const isHealthCheck = path === "/api/health";
  if (!isHealthCheck && !(await ensureApiReachable())) {
    throw new ApiError("API server is offline. Start the server and retry.", 0);
  }

  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    if (isHealthCheck) apiReachableUntil = Date.now() + API_RECHECK_MS;
  } catch {
    apiReachableUntil = 0;
    throw new ApiError("Network error. Please check your internet connection.", 0);
  }

  let payload: { success?: boolean; data?: T; error?: { message?: string } } | null = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiError(payload?.error?.message ?? `Request failed (${response.status})`, response.status);
  }

  return payload?.data as T;
}

export type GatewayRole = { key: string; name: string };

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  roles: string[];
};

export type LoginResult = { token: string; user: AuthUser };

export type MePayload = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
  roles: GatewayRole[];
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: "player" | "team_manager" | "fan";
};

export type Tournament = {
  id: string;
  organizationId: string | null;
  name: string;
  slug: string;
  sport: string;
  format: string;
  status: string;
  startDate: string;
  endDate: string;
  registrationOpen: string | null;
  registrationClose: string | null;
  venueId: string | null;
  venueName: string | null;
  venueCity: string | null;
  description: string | null;
  prizePool: string | null;
  maxTeams: number | null;
  tournamentType: string | null;
  leagueId?: string | null;
  category: "open" | "corporate";
  imageUrl: string | null;
  leagueName?: string | null;
  leagueCode?: string | null;
  leagueCategory?: "corporate" | "open" | null;
  durationLabel: string | null;
  ballType: string;
  oversPerMatch: number;
  maxMatchesPerTeam: number;
  allowRepeatedOpponents: boolean;
  groundName: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type League = {
  id: string;
  code: string;
  name: string;
  fullName: string;
  slug: string;
  category: "corporate" | "open";
  logoUrl: string | null;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
};

export type TournamentTeam = {
  id: string;
  name: string;
  shortName: string;
  city: string;
  logoUrl: string | null;
};

export type TournamentDetail = Tournament & {
  teams: TournamentTeam[];
};

export type MyTournament = Tournament & {
  teamId: string;
  teamName: string;
  registrationStatus: string;
};

export type TournamentRegistration = {
  id: string;
  tournamentId: string;
  tournamentName: string;
  tournamentSlug: string;
  teamId: string;
  teamName: string;
  userId: string;
  userName: string;
  userEmail: string;
  message: string | null;
  status: string;
  adminNote: string | null;
  requestedAt: string;
  resolvedAt: string | null;
};
export type MatchSummary = {
  id: string;
  tournamentId: string | null;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homeTeamName: string | null;
  homeTeamShort: string | null;
  awayTeamName: string | null;
  awayTeamShort: string | null;
  venueId: string | null;
  venueName: string | null;
  venueCity: string | null;
  matchNumber: string | null;
  title: string | null;
  entryType: string;
  description: string | null;
  location: string | null;
  format: string;
  status: string;
  scheduledAt: string | null;
  tossWinnerTeamId: string | null;
  tossDecision: string | null;
  resultText: string | null;
  winnerTeamId?: string | null;
  currentRuns?: number;
  currentWickets?: number;
  currentOvers?: string | null;
  primaryScorerName?: string | null;
  youtubeLiveUrl?: string | null;
  txid?: string | null;
};

export type Team = {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  city: string;
  captainName: string | null;
  logoUrl: string | null;
  tournamentId: string | null;
  tournamentName?: string | null;
  maxPlayers: number;
  wins: number;
  losses: number;
  organizationName?: string | null;
};

export type Player = {
  id: string;
  name: string;
  role: string;
  battingStyle: string | null;
  bowlingStyle: string | null;
  userId: string | null;
  dateOfBirth?: string | null;
  email?: string | null;
  phone?: string | null;
  bloodGroup?: string | null;
  instagram?: string | null;
  jerseyNumber?: string | null;
  jerseyName?: string | null;
  sleeveType?: string | null;
  tshirtSize?: string | null;
  trackPantSize?: string | null;
  emergencyContactName?: string | null;
  emergencyContactNumber?: string | null;
  mcaRegistered?: boolean;
  photoUrl?: string | null;
  teamId?: string | null;
  teamName?: string | null;
};

export type PlayerStats = {
  playerId: string;
  playerName: string;
  role: string;
  photoUrl: string | null;
  jerseyNumber: string | null;
  battingStyle: string | null;
  bowlingStyle: string | null;
  teamName: string | null;
  matches: number;
  innings: number;
  runs: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  dismissals: number;
  notOuts: number;
  highestScore: number;
  average: number;
  strikeRate: number;
  wickets: number;
  runsConceded: number;
  ballsBowled: number;
  economy: number;
  catches: number;
  runOuts: number;
};

export type PlayerTournamentStats = {
  tournamentId: string | null;
  tournamentName: string;
  matches: number;
  runs: number;
  wickets: number;
  catches: number;
  runOuts: number;
};

export type PlayerMatchStats = {
  matchId: string;
  title: string | null;
  scheduledAt: string | null;
  format: string;
  status: string;
  resultText: string | null;
  teamName: string | null;
  runs: number;
  ballsFaced: number;
  wickets: number;
  runsConceded: number;
  catches: number;
  runOuts: number;
};

export type PlayerStatsDetail = {
  player: PlayerStats;
  tournamentStats: PlayerTournamentStats[];
  recentMatches: PlayerMatchStats[];
};

export type PlayerInput = {
  name: string;
  role: string;
  teamId?: string;
  battingStyle?: string;
  bowlingStyle?: string;
  dateOfBirth?: string;
  email?: string;
  phone?: string;
  bloodGroup?: string;
  instagram?: string;
  jerseyNumber?: string;
  jerseyName?: string;
  sleeveType?: string;
  tshirtSize?: string;
  trackPantSize?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  mcaRegistered?: boolean;
  photoUrl?: string;
};

export type TeamJoinRequest = {
  id: string;
  teamId: string;
  teamName?: string;
  userId?: string;
  playerId?: string;
  playerName?: string;
  playerEmail?: string | null;
  userEmail?: string | null;
  status: string;
  message: string | null;
  adminNote?: string | null;
  requestedAt: string;
};
export type TeamInput = {
  name: string;
  shortName: string;
  city: string;
  captainName?: string | null;
  logoUrl?: string | null;
  tournamentId?: string | null;
  maxPlayers?: number;
  wins?: number;
  losses?: number;
};

export type ScoringPeriod = {
  id: string;
  matchId: string;
  periodNumber: number;
  battingTeamId: string | null;
  bowlingTeamId: string | null;
  runs: number;
  wickets: number;
  overs: string;
  status: string;
  strikerId?: string | null;
  nonStrikerId?: string | null;
  currentBowlerId?: string | null;
};

export type ScoringEvent = {
  id: string;
  matchId: string;
  periodId: string | null;
  eventType: string;
  payload: string | null;
  createdBy: string | null;
  createdAt: string;
};

export type Scorecard = {
  id: string;
  matchId: string;
  periodId?: string | null;
  teamId: string;
  playerId: string;
  battingRuns: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  bowlingOvers: string | null;
  maidens: number;
  runsConceded: number;
  wickets: number;
  catches: number;
  runOuts: number;
  isOut?: boolean;
};

export type ScoringPlayer = {
  id: string;
  name: string;
  role: string;
  photoUrl: string | null;
  teamId: string;
};

export type ScoringState = {
  match: MatchSummary;
  periods: ScoringPeriod[];
  events: ScoringEvent[];
  scorecards: Scorecard[];
  players: ScoringPlayer[];
  oversPerMatch: number;
  txid?: string | null;
};

export type MatchDetail = MatchSummary & {
  periods: ScoringPeriod[];
  events: ScoringEvent[];
  scorecards: Scorecard[];
};

export type ScoringBallInput = {
  batterId: string;
  bowlerId: string;
  runs: number;
  batRuns?: number;
  extraType?: "wide" | "no_ball" | "bye" | "leg_bye";
  extraRuns?: number;
  wicket?: boolean;
  wicketType?: string;
  fielderId?: string;
  dismissedBatterId?: string;
  commentary?: string;
};

export type ScoringPlayersInput = {
  strikerId: string;
  nonStrikerId: string;
  bowlerId: string;
};

export type MatchInput = {
  tournamentId?: string | null;
  homeTeamId?: string | null;
  awayTeamId?: string | null;
  venueId?: string | null;
  matchNumber?: string | null;
  title?: string | null;
  entryType?: string;
  description?: string | null;
  location?: string | null;
  format?: string;
  status?: string;
  scheduledAt?: string | null;
  resultText?: string | null;
  tossWinnerTeamId?: string | null;
  tossDecision?: "bat" | "bowl";
  youtubeLiveUrl?: string | null;
};

export type HelpChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type HelpChatLink = {
  label: string;
  href: string;
};

export type HelpChatResult = {
  answer: string;
  links: HelpChatLink[];
  aiEnabled: boolean;
  sources: string[];
};

export type Venue = {
  id: string;
  name: string;
  city: string;
  address: string | null;
  capacity: number | null;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  roles: GatewayRole[];
};

export type ScorerAssignment = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  tournamentId: string | null;
  tournamentName: string | null;
  matchId: string | null;
  matchTitle: string | null;
  matchNumber: string | null;
  homeTeamName: string | null;
  awayTeamName: string | null;
  assignedBy: string | null;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
  userId: string | null;
  userName: string | null;
};

export type NewsItem = {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  body: string | null;
  imageUrl: string | null;
  published: boolean;
  publishedAt: string | null;
};

export type ContactInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type TournamentFee = {
  id: string;
  tournamentId: string;
  teamId: string | null;
  amount: number;
  currency: string;
  status: string;
  dueDate: string | null;
  paidAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type EventItem = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  city: string | null;
  venue: string | null;
  imageUrl: string | null;
  published: boolean;
  createdAt: string;
};

export type MediaImage = {
  id: string;
  name: string;
  url: string;
  category: string;
  createdBy: string | null;
  createdAt: string;
};

export type AdminStats = {
  players: number;
  teams: number;
  matches: number;
  tournaments: number;
  inquiries: number;
};

export type ContactInput = {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
};

export type FeeInput = {
  tournamentId: string;
  teamId?: string;
  amount: number;
  currency?: string;
  status: string;
  dueDate?: string;
  paidAt?: string;
  notes?: string;
};

export type EventInput = {
  title: string;
  category: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  city?: string;
  venue?: string;
  imageUrl?: string;
  published: boolean;
};

export type MediaInput = {
  name: string;
  url: string;
  category: string;
};

export type ProfileUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
};

export type PlayerProfile = {
  userId: string;
  playerInitials: string | null;
  dateOfBirth: string | null;
  bloodGroup: string | null;
  instagram: string | null;
  emergencyContactName: string | null;
  emergencyContactNumber: string | null;
  playingStyle: string | null;
  jerseyNumber: string | null;
  jerseyName: string | null;
  sleeveType: string | null;
  tshirtSize: string | null;
  trackPantSize: string | null;
  profileEditUsed: boolean;
  profileCompletedAt: string | null;
  updatedAt: string;
};

export type ProfileStatus = {
  isPlayer: boolean;
  completed: boolean;
  canEdit: boolean;
  editUsed: boolean;
  completedAt: string | null;
  missingFields: { key: string; label: string }[];
};

export type ProfileEditRequest = {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  message: string | null;
  status: string;
  adminNote: string | null;
  requestedAt: string;
  resolvedAt: string | null;
  resolvedBy?: string | null;
};

export type ProfileResponse = {
  user: ProfileUser;
  profile: PlayerProfile | null;
  status: ProfileStatus;
  request: ProfileEditRequest | null;
};

export type ProfileInput = {
  name?: string;
  email?: string;
  phone?: string | null;
  avatarUrl?: string | null;
  playerInitials?: string | null;
  dateOfBirth?: string | null;
  bloodGroup?: string | null;
  instagram?: string | null;
  emergencyContactName?: string | null;
  emergencyContactNumber?: string | null;
  playingStyle?: string | null;
  jerseyNumber?: string | null;
  jerseyName?: string | null;
  sleeveType?: string | null;
  tshirtSize?: string | null;
  trackPantSize?: string | null;
};

export type Standing = {
  id: string;
  tournamentId: string;
  teamId: string;
  teamName: string;
  teamShort: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  points: number;
  nrr: number;
};

export type LeaderboardRow = {
  playerId: string;
  playerName: string;
  teamName: string;
  value: number;
};

export type Leaderboards = {
  runs: LeaderboardRow[];
  wickets: LeaderboardRow[];
};
export type TournamentInput = {
  name: string;
  startDate: string;
  endDate: string;
  format: string;
  status: string;
  venueId?: string;
  prizePool?: string;
  maxTeams?: number;
  description?: string;
  tournamentType?: string;
  leagueId?: string | null;
  category?: "open" | "corporate";
  imageUrl?: string | null;
  durationLabel?: string;
  ballType?: string;
  oversPerMatch?: number;
  maxMatchesPerTeam?: number;
  allowRepeatedOpponents?: boolean;
  groundName?: string;
};

function queryString(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const value = search.toString();
  return value ? `?${value}` : "";
}

export const api = {
  health: () => request<{ status: string; service: string; environment: string; time: string }>("/api/health"),

  sealMatchRealtime: (matchId: string) =>
    request<SealedLiveQuery<Record<string, unknown>>>(`/api/realtime/matches/${matchId}`, { method: "POST" }),

  sealLiveMatchesRealtime: () =>
    request<SealedLiveQuery<Record<string, unknown>>>("/api/realtime/live", { method: "POST" }),

  sealStandingsRealtime: (tournamentId: string) =>
    request<SealedLiveQuery<Record<string, unknown>>>(`/api/realtime/tournaments/${tournamentId}/standings`, {
      method: "POST",
    }),

  sealSmokeRealtime: () =>
    request<SealedLiveQuery<Record<string, unknown>>>("/api/realtime/smoke", { method: "POST" }),

  login: (email: string, password: string) =>
    request<LoginResult>("/api/auth/login", { method: "POST", body: { email, password } }),

  register: (input: RegisterInput) =>
    request<LoginResult>("/api/auth/register", { method: "POST", body: input }),

  me: (token: string) => request<MePayload>("/api/auth/me", { token }),

  chat: (input: { message: string; sessionId: string; history?: HelpChatMessage[] }) =>
    request<HelpChatResult>("/api/chat", { method: "POST", body: input }),

  profile: (token: string) => request<ProfileResponse>("/api/profile", { token }),

  updateProfile: (token: string, input: ProfileInput) =>
    request<ProfileResponse>("/api/profile", { method: "PATCH", body: input, token }),

  requestProfileEdit: (token: string, message?: string) =>
    request<ProfileEditRequest>("/api/profile/edit-request", {
      method: "POST",
      body: { message },
      token,
    }),

  leagues: (category?: "corporate" | "open") =>
    request<League[]>(`/api/leagues${queryString({ category })}`),

  league: (slug: string) => request<League>(`/api/leagues/${slug}`),

  tournaments: (status?: string) =>
    request<Tournament[]>(`/api/tournaments${queryString({ status })}`),

  leagueTournaments: (leagueId: string) =>
    request<Tournament[]>(`/api/tournaments${queryString({ leagueId })}`),

  categoryTournaments: (leagueCategory: "corporate" | "open") =>
    request<Tournament[]>(`/api/tournaments${queryString({ leagueCategory })}`),

  tournament: (idOrSlug: string) => request<TournamentDetail>(`/api/tournaments/${idOrSlug}`),

  myTournaments: (token: string) => request<MyTournament[]>("/api/tournaments/mine", { token }),

  myTournamentRegistration: (token: string, idOrSlug: string) =>
    request<TournamentRegistration | null>(`/api/tournaments/${idOrSlug}/registration`, { token }),

  registerForTournament: (token: string, idOrSlug: string, input: { teamId?: string; message?: string } = {}) =>
    request<{ id: string; status: string }>(`/api/tournaments/${idOrSlug}/register`, { method: "POST", body: input, token }),

  joinTournament: (
    token: string,
    idOrSlug: string,
    input:
      | { role: "captain"; teamName: string; teamPhotoUrl?: string | null; city?: string; message?: string }
      | { role: "player"; teamId: string; message?: string },
  ) =>
    request<{ role: "captain" | "player"; team: Team; tournamentId: string }>(`/api/tournaments/${idOrSlug}/join`, {
      method: "POST",
      body: input,
      token,
    }),

  tournamentRegistrations: (token: string, status?: string) =>
    request<TournamentRegistration[]>(`/api/tournaments/registrations${queryString({ status })}`, { token }),

  resolveTournamentRegistration: (
    token: string,
    tournamentId: string,
    requestId: string,
    input: { status: "approved" | "rejected"; adminNote?: string },
  ) =>
    request<TournamentRegistration>(`/api/tournaments/${tournamentId}/registrations/${requestId}`, {
      method: "PATCH",
      body: input,
      token,
    }),
  matches: (params: { status?: string; tournamentId?: string } = {}) =>
    request<MatchSummary[]>(`/api/matches${queryString(params)}`),

  match: (id: string) => request<MatchDetail>(`/api/matches/${id}`),

  teams: () => request<Team[]>("/api/teams"),

  playerStatsList: (params: {
    tournamentId?: string;
    teamId?: string;
    role?: string;
    q?: string;
    sort?: string;
    limit?: number;
  } = {}) =>
    request<PlayerStats[]>(
      `/api/players/stats${queryString({
        tournamentId: params.tournamentId,
        teamId: params.teamId,
        role: params.role,
        q: params.q,
        sort: params.sort,
        limit: params.limit ? String(params.limit) : undefined,
      })}`,
    ),

  playerStats: (id: string, tournamentId?: string) =>
    request<PlayerStatsDetail>(`/api/players/${id}/stats${queryString({ tournamentId })}`),

  myPlayerStats: (token: string) => request<PlayerStatsDetail>("/api/players/me/stats", { token }),

  players: () => request<Player[]>("/api/players"),

  createPlayer: (token: string, input: PlayerInput) =>
    request<Player>("/api/players", { method: "POST", body: input, token }),

  updatePlayer: (token: string, id: string, input: Partial<PlayerInput>) =>
    request<Player>(`/api/players/${id}`, { method: "PATCH", body: input, token }),

  deletePlayer: (token: string, id: string) =>
    request<{ id: string }>(`/api/players/${id}`, { method: "DELETE", token }),

  createTeam: (token: string, input: TeamInput) =>
    request<Team>("/api/teams", { method: "POST", body: input, token }),

  updateTeam: (token: string, id: string, input: Partial<TeamInput>) =>
    request<Team>(`/api/teams/${id}`, { method: "PATCH", body: input, token }),

  joinTeam: (token: string, teamId: string, message?: string) =>
    request<{ id: string; status: string }>(`/api/teams/${teamId}/join-request`, {
      method: "POST",
      body: { message },
      token,
    }),

  myTeamJoinRequests: (token: string) =>
    request<TeamJoinRequest[]>("/api/teams/join-requests/mine", { token }),

  teamJoinRequests: (token: string) =>
    request<TeamJoinRequest[]>("/api/teams/join-requests", { token }),

  resolveTeamJoinRequest: (token: string, id: string, status: "approved" | "rejected", adminNote?: string) =>
    request<TeamJoinRequest>(`/api/teams/join-requests/${id}`, {
      method: "PATCH",
      body: { status, adminNote },
      token,
    }),
  deleteTeam: (token: string, id: string) =>
    request<{ id: string }>(`/api/teams/${id}`, { method: "DELETE", token }),

  createMatch: (token: string, input: MatchInput) =>
    request<MatchSummary>("/api/matches", { method: "POST", body: input, token }),

  updateMatch: (token: string, id: string, input: Partial<MatchInput>) =>
    request<MatchSummary>(`/api/matches/${id}`, { method: "PATCH", body: input, token }),

  deleteMatch: (token: string, id: string) =>
    request<{ id: string }>(`/api/matches/${id}`, { method: "DELETE", token }),

  scoringMatches: (token: string) => request<MatchSummary[]>("/api/scoring/matches", { token }),

  scoringMatch: (token: string, id: string) => request<ScoringState>(`/api/scoring/matches/${id}`, { token }),

  startScoring: (token: string, id: string, input: { tossWinnerTeamId: string; tossDecision: "bat" | "bowl" }) =>
    request<ScoringState>(`/api/scoring/matches/${id}/start`, { method: "POST", body: input, token }),

  setScoringPlayers: (token: string, id: string, input: ScoringPlayersInput) =>
    request<ScoringState>(`/api/scoring/matches/${id}/players`, { method: "POST", body: input, token }),

  endInnings: (token: string, id: string) =>
    request<ScoringState>(`/api/scoring/matches/${id}/end-innings`, { method: "POST", body: {}, token }),

  recordBall: (token: string, id: string, input: ScoringBallInput) =>
    request<ScoringState>(`/api/scoring/matches/${id}/balls`, { method: "POST", body: input, token }),

  undoBall: (token: string, id: string) =>
    request<ScoringState>(`/api/scoring/matches/${id}/balls/undo`, { method: "POST", body: {}, token }),

  completeMatch: (token: string, id: string, input: { winnerTeamId?: string | null; resultText?: string }) =>
    request<ScoringState>(`/api/scoring/matches/${id}/complete`, { method: "POST", body: input, token }),

  venues: () => request<Venue[]>("/api/venues"),

  news: () => request<NewsItem[]>("/api/news"),

  adminNews: (token: string) => request<NewsItem[]>("/api/news/admin", { token }),

  newsBySlug: (slug: string) => request<NewsItem>(`/api/news/${slug}`),

  events: () => request<EventItem[]>("/api/events"),

  adminEvents: (token: string) => request<EventItem[]>("/api/events/admin", { token }),

  eventBySlug: (slug: string) => request<EventItem>(`/api/events/${slug}`),

  createEvent: (token: string, input: EventInput) =>
    request<EventItem>("/api/events", { method: "POST", body: input, token }),

  updateEvent: (token: string, id: string, input: Partial<EventInput>) =>
    request<EventItem>(`/api/events/${id}`, { method: "PATCH", body: input, token }),

  deleteEvent: (token: string, id: string) =>
    request<{ id: string }>(`/api/events/${id}`, { method: "DELETE", token }),

  createNews: (
    token: string,
    input: { title: string; category: string; excerpt?: string; body?: string; imageUrl?: string; published?: boolean; publishedAt?: string },
  ) => request<NewsItem>("/api/news", { method: "POST", body: input, token }),

  updateNews: (
    token: string,
    id: string,
    input: { title?: string; category?: string; excerpt?: string; body?: string; imageUrl?: string; published?: boolean; publishedAt?: string },
  ) => request<NewsItem>(`/api/news/${id}`, { method: "PATCH", body: input, token }),

  deleteNews: (token: string, id: string) =>
    request<{ id: string }>(`/api/news/${id}`, { method: "DELETE", token }),

  media: () => request<MediaImage[]>("/api/media"),

  createMedia: (token: string, input: MediaInput) =>
    request<MediaImage>("/api/media", { method: "POST", body: input, token }),

  deleteMedia: (token: string, id: string) =>
    request<{ id: string }>(`/api/media/${id}`, { method: "DELETE", token }),

  fees: (token: string, params: { tournamentId?: string; status?: string } = {}) =>
    request<TournamentFee[]>(`/api/fees${queryString(params)}`, { token }),

  createFee: (token: string, input: FeeInput) =>
    request<TournamentFee>("/api/fees", { method: "POST", body: input, token }),

  updateFee: (token: string, id: string, input: Partial<FeeInput>) =>
    request<TournamentFee>(`/api/fees/${id}`, { method: "PATCH", body: input, token }),

  deleteFee: (token: string, id: string) =>
    request<{ id: string }>(`/api/fees/${id}`, { method: "DELETE", token }),

  contactInquiries: (token: string, params: { status?: string; q?: string } = {}) =>
    request<ContactInquiry[]>(`/api/contact${queryString(params)}`, { token }),

  updateInquiryStatus: (token: string, id: string, status: string) =>
    request<ContactInquiry>(`/api/contact/${id}`, { method: "PATCH", body: { status }, token }),

  submitContact: (input: ContactInput) =>
    request<ContactInquiry>("/api/contact", { method: "POST", body: input }),

  adminStats: (token: string) => request<AdminStats>("/api/admin/stats", { token }),

  roles: () => request<GatewayRole[]>("/api/auth/roles"),

  updateUserRoles: (token: string, id: string, roles: string[]) =>
    request<{ userId: string; roles: GatewayRole[] }>(`/api/users/${id}/roles`, {
      method: "PATCH",
      body: { roles },
      token,
    }),

  updateUserStatus: (token: string, id: string, isActive: boolean) =>
    request<{ id: string; isActive: boolean }>(`/api/users/${id}/status`, {
      method: "PATCH",
      body: { isActive },
      token,
    }),

  resetUserPassword: (token: string, id: string, password: string, currentPassword?: string) =>
    request<{ id: string }>(`/api/users/${id}/password`, {
      method: "PATCH",
      body: { password, ...(currentPassword ? { currentPassword } : {}) },
      token,
    }),

  standings: (tournamentId: string) =>
    request<Standing[]>(`/api/standings${queryString({ tournamentId })}`),

  leaderboards: (tournamentId?: string) =>
    request<Leaderboards>(`/api/standings/leaders${queryString({ tournamentId })}`),

  users: (token: string) => request<AdminUser[]>("/api/users", { token }),

  scorerAssignments: (token: string) => request<ScorerAssignment[]>("/api/scorer-assignments", { token }),

  createScorerAssignment: (
    token: string,
    input: { userId: string; tournamentId?: string; matchId?: string },
  ) => request<ScorerAssignment>("/api/scorer-assignments", { method: "POST", body: input, token }),

  deleteScorerAssignment: (token: string, id: string) =>
    request<{ id: string }>(`/api/scorer-assignments/${id}`, { method: "DELETE", token }),

  profileEditRequests: (token: string) =>
    request<ProfileEditRequest[]>("/api/users/profile-edit-requests", { token }),

  resolveProfileEditRequest: (token: string, id: string, status: "approved" | "rejected", adminNote?: string) =>
    request<ProfileEditRequest>(`/api/users/profile-edit-requests/${id}`, {
      method: "PATCH",
      body: { status, adminNote },
      token,
    }),

  auditLogs: (token: string, limit = 12) =>
    request<AuditLog[]>(`/api/audit-logs${queryString({ limit: String(limit) })}`, { token }),

  createTournament: (token: string, input: TournamentInput) =>
    request<Tournament>("/api/tournaments", { method: "POST", body: input, token }),

  updateTournament: (token: string, id: string, input: Partial<TournamentInput>) =>
    request<Tournament>(`/api/tournaments/${id}`, { method: "PATCH", body: input, token }),

  deleteTournament: (token: string, id: string) =>
    request<{ id: string }>(`/api/tournaments/${id}`, { method: "DELETE", token }),
};
