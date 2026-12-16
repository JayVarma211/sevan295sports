import type { MatchImportRow, MatchSummary, Team, Tournament } from "@/lib/api";

export const SCHEDULE_TEMPLATE_HEADERS = [
  "Date",
  "Time",
  "Team A",
  "Team B",
  "Tournament",
  "Ground",
  "Format",
  "Type",
  "Status",
  "Match No.",
  "Title",
  "YouTube URL",
] as const;

const FIELD_ALIASES: Record<string, string[]> = {
  date: ["date", "matchdate", "fixturedate", "dateofmatch"],
  time: ["time", "matchtime", "starttime", "start"],
  teamA: ["teama", "team1", "home", "hometeam", "home team", "firstteam", "team a"],
  teamB: ["teamb", "team2", "away", "awayteam", "away team", "secondteam", "team b"],
  tournament: ["tournament", "tournamentname", "league", "league name"],
  ground: ["ground", "venue", "location", "groundname", "venuename", "venue name"],
  format: ["format", "matchformat"],
  type: ["type", "entrytype", "entry type"],
  status: ["status"],
  matchNumber: ["matchno", "matchnumber", "match no", "match number", "matchno.", "fixtureno", "fixture number"],
  title: ["title", "fixture", "fixturename", "matchname", "match title"],
  youtube: ["youtubeurl", "youtubeliveurl", "youtube", "youtubelink", "stream", "youtube live url"],
};

type RawRow = unknown[];

export type ParsedScheduleRow = {
  rowNumber: number;
  scheduledLabel: string;
  teamALabel: string;
  teamBLabel: string;
  tournamentLabel: string;
  groundLabel: string;
  entryType: string;
  status: string;
  duplicate: boolean;
  duplicateMessage: string | null;
  errors: string[];
  payload: MatchImportRow | null;
};

export type ScheduleParseContext = {
  teams: Team[];
  tournaments: Tournament[];
  existingMatches: MatchSummary[];
  defaultTournamentId?: string;
  defaultGround?: string;
};

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    const pad = (part: number) => String(part).padStart(2, "0");
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }
  return String(value).replace(/\s+/g, " ").trim();
}

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function headerKey(value: unknown): string {
  return text(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function validYmd(year: number, month: number, day: number): boolean {
  if (year < 1900 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function formatYmd(year: number, month: number, day: number): string | null {
  return validYmd(year, month, day) ? `${year}-${pad2(month)}-${pad2(day)}` : null;
}

function dateFromExcelSerial(serial: number): { date: string; time: string } | null {
  if (!Number.isFinite(serial) || serial < 1) return null;
  const milliseconds = Math.round(serial * 86400000);
  const date = new Date(Date.UTC(1899, 11, 30) + milliseconds);
  if (Number.isNaN(date.getTime())) return null;
  const ymd = formatYmd(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  if (!ymd) return null;
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  return { date: ymd, time: hours || minutes ? `${pad2(hours)}:${pad2(minutes)}` : "" };
}

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function parseDatePart(value: string): string | null {
  const cleaned = value.trim().replace(/\./g, "-");
  const ymd = cleaned.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (ymd) return formatYmd(Number(ymd[1]), Number(ymd[2]), Number(ymd[3]));

  const dmy = cleaned.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dmy) {
    const first = Number(dmy[1]);
    const second = Number(dmy[2]);
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    const dayFirst = first > 12 || second <= 12;
    const day = dayFirst ? first : second;
    const month = dayFirst ? second : first;
    return formatYmd(year, month, day);
  }

  const dayMonthName = cleaned.match(/^(\d{1,2})[\s-]+([A-Za-z]{3,})[\s,-]+(\d{2,4})$/);
  if (dayMonthName) {
    const month = MONTHS[dayMonthName[2].toLowerCase()];
    let year = Number(dayMonthName[3]);
    if (year < 100) year += 2000;
    if (month) return formatYmd(year, month, Number(dayMonthName[1]));
  }

  const monthNameDay = cleaned.match(/^([A-Za-z]{3,})[\s-]+(\d{1,2}),?[\s-]+(\d{2,4})$/);
  if (monthNameDay) {
    const month = MONTHS[monthNameDay[1].toLowerCase()];
    let year = Number(monthNameDay[3]);
    if (year < 100) year += 2000;
    if (month) return formatYmd(year, month, Number(monthNameDay[2]));
  }

  if (/[A-Za-z]/.test(cleaned)) {
    const parsed = new Date(cleaned);
    if (!Number.isNaN(parsed.getTime())) {
      return formatYmd(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
    }
  }
  return null;
}

function parseTimePart(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return "";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return `${pad2(value.getHours())}:${pad2(value.getMinutes())}`;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    const fraction = value - Math.floor(value);
    const totalMinutes = Math.round(fraction * 1440) % 1440;
    return `${pad2(Math.floor(totalMinutes / 60))}:${pad2(totalMinutes % 60)}`;
  }

  const raw = text(value);
  if (!raw) return "";
  if (/^(tbd|tbc)$/i.test(raw)) return "";
  const match = raw.match(/^(\d{1,2})(?:[:.](\d{2}))?(?::\d{2})?\s*([AaPp][Mm])?$/);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? "0");
  const meridiem = match[3]?.toLowerCase();
  if (minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === "am") hours = hours === 12 ? 0 : hours;
    else hours = hours === 12 ? 12 : hours + 12;
  } else if (hours > 23) {
    return null;
  }
  return `${pad2(hours)}:${pad2(minutes)}`;
}

function parseScheduleCell(
  dateValue: unknown,
  timeValue: unknown,
): { scheduledAt: string | null; label: string; error?: string } {
  let date: string | null = null;
  let embeddedTime = "";
  let tbd = false;

  if (dateValue instanceof Date) {
    if (Number.isNaN(dateValue.getTime())) {
      return { scheduledAt: null, label: "Invalid date", error: "Invalid date." };
    }
    date = formatYmd(dateValue.getFullYear(), dateValue.getMonth() + 1, dateValue.getDate());
    if (dateValue.getHours() || dateValue.getMinutes()) {
      embeddedTime = `${pad2(dateValue.getHours())}:${pad2(dateValue.getMinutes())}`;
    }
  } else if (typeof dateValue === "number") {
    if (!Number.isFinite(dateValue)) {
      return { scheduledAt: null, label: "Invalid date", error: "Invalid date." };
    }
    const serial = dateFromExcelSerial(dateValue);
    date = serial?.date ?? null;
    embeddedTime = serial?.time ?? "";
  } else {
    const raw = text(dateValue);
    if (!raw) {
      return { scheduledAt: null, label: "—", error: "Date is required (or write TBD)." };
    }
    if (/^(tbd|tbc|to be decided|to be confirmed)$/i.test(raw)) {
      tbd = true;
    } else {
      const iso = raw.match(/^(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})(?:[T\s,]+(.+))?$/);
      const dmy = raw.match(/^(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})(?:[T\s,]+(.+))?$/);
      const match = iso ?? dmy;
      if (match) {
        date = parseDatePart(match[1]);
        if (match[2]) {
          const parsedTime = parseTimePart(match[2]);
          if (parsedTime) embeddedTime = parsedTime;
        }
      } else {
        date = parseDatePart(raw);
      }
      if (!date) {
        return { scheduledAt: null, label: raw, error: `Could not read the date "${raw}".` };
      }
    }
  }

  if (tbd) {
    return { scheduledAt: "TBD", label: "TBD" };
  }

  let time = "";
  const rawTime = text(timeValue);
  if (!rawTime) {
    time = embeddedTime;
  } else if (/^(tbd|tbc)$/i.test(rawTime)) {
    time = "";
  } else {
    const parsedTime = parseTimePart(timeValue);
    if (parsedTime === null) {
      return { scheduledAt: null, label: date ?? "—", error: `Could not read the time "${rawTime}".` };
    }
    time = parsedTime;
  }

  const scheduledAt = date ? (time ? `${date}T${time}` : date) : null;
  if (!scheduledAt) {
    return { scheduledAt: null, label: "—", error: "Date is required (or write TBD)." };
  }
  return { scheduledAt, label: time ? `${date} · ${time}` : date ?? scheduledAt };
}

function buildNameIndex(items: { id: string; name: string; shortName?: string | null }[]) {
  const index = new Map<string, string | null>();
  const add = (raw: string | null | undefined, id: string) => {
    const key = normalizeKey(raw ?? "");
    if (!key) return;
    if (!index.has(key)) index.set(key, id);
    else if (index.get(key) !== id) index.set(key, null);
  };
  for (const item of items) {
    add(item.name, item.id);
    add(item.shortName, item.id);
  }
  return index;
}

function fixtureKey(
  tournamentId: string | null | undefined,
  homeTeamId: string | null | undefined,
  awayTeamId: string | null | undefined,
  scheduledAt: string | null | undefined,
): string | null {
  if (!homeTeamId || !awayTeamId || !scheduledAt) return null;
  return [tournamentId ?? "", [homeTeamId, awayTeamId].sort().join("|"), scheduledAt].join("::");
}

function isYouTubeUrl(value: string): boolean {
  try {
    const host = new URL(value).hostname.toLowerCase().replace(/^www\./, "");
    return ["youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com"].includes(host);
  } catch {
    return false;
  }
}

function entryTypeValue(raw: string): string | null {
  const key = normalizeKey(raw);
  if (!key || ["match", "game", "fixture"].includes(key)) return "match";
  if (["practice", "practice session", "net practice", "training"].includes(key)) return "practice";
  if (["other", "custom", "event", "other entry"].includes(key)) return "other";
  return null;
}

function statusValue(raw: string): string | null {
  const key = normalizeKey(raw);
  if (!key) return "upcoming";
  if (key === "scheduled") return "upcoming";
  if (["upcoming", "live", "completed", "postponed", "cancelled", "canceled"].includes(key)) {
    return key === "canceled" ? "cancelled" : key;
  }
  return null;
}

export async function parseScheduleFile(
  file: File,
  context: ScheduleParseContext,
): Promise<ParsedScheduleRow[]> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  // Read Excel dates as serial numbers so they are converted to calendar dates
  // without any timezone shift from the browser's local clock.
  const workbook = XLSX.read(buffer, { type: "array", cellDates: false });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error("The workbook has no sheets.");
  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<RawRow>(sheet, {
    header: 1,
    defval: "",
    raw: true,
    blankrows: false,
  });
  if (rawRows.length === 0) throw new Error("The sheet is empty.");

  let headerIndex = -1;
  let columns: Record<string, number> = {};
  const aliasLookup = new Map<string, string>();
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    for (const alias of aliases) aliasLookup.set(headerKey(alias), field);
  }

  const scanLimit = Math.min(rawRows.length, 20);
  for (let index = 0; index < scanLimit; index += 1) {
    const candidate = rawRows[index] ?? [];
    const found: Record<string, number> = {};
    candidate.forEach((cell, cellIndex) => {
      const field = aliasLookup.get(headerKey(cell));
      if (field && found[field] === undefined) found[field] = cellIndex;
    });
    if (found.date !== undefined && found.teamA !== undefined && found.teamB !== undefined) {
      headerIndex = index;
      columns = found;
      break;
    }
  }

  if (headerIndex < 0) {
    throw new Error(
      "Could not find the required columns. Include headers for Date, Team A and Team B (use the template for the full format).",
    );
  }

  const teamIndex = buildNameIndex(context.teams);
  const tournamentIndex = buildNameIndex(context.tournaments);
  const defaultTournament = context.defaultTournamentId
    ? context.tournaments.find((item) => item.id === context.defaultTournamentId) ?? null
    : null;
  const existingKeys = new Set<string>();
  for (const match of context.existingMatches) {
    if (match.status === "cancelled") continue;
    const key = fixtureKey(match.tournamentId, match.homeTeamId, match.awayTeamId, match.scheduledAt);
    if (key) existingKeys.add(key);
  }
  const seenKeys = new Map<string, number>();
  const parsed: ParsedScheduleRow[] = [];

  for (let rowIndex = headerIndex + 1; rowIndex < rawRows.length; rowIndex += 1) {
    const raw = rawRows[rowIndex] ?? [];
    const cell = (field: string): unknown => (columns[field] !== undefined ? raw[columns[field]] : "");
    const rowNumber = rowIndex + 1;

    const teamARaw = text(cell("teamA"));
    const teamBRaw = text(cell("teamB"));
    const tournamentRaw = text(cell("tournament"));
    const groundRaw = text(cell("ground"));
    const formatRaw = text(cell("format"));
    const typeRaw = text(cell("type"));
    const statusRaw = text(cell("status"));
    const matchNumberRaw = text(cell("matchNumber"));
    const titleRaw = text(cell("title"));
    const youtubeRaw = text(cell("youtube"));

    const anyData =
      teamARaw ||
      teamBRaw ||
      tournamentRaw ||
      groundRaw ||
      formatRaw ||
      typeRaw ||
      statusRaw ||
      matchNumberRaw ||
      titleRaw ||
      youtubeRaw ||
      text(cell("date")) ||
      text(cell("time"));
    if (!anyData) continue;

    const errors: string[] = [];
    const entryType = entryTypeValue(typeRaw);
    if (!entryType) {
      errors.push(`Unknown type "${typeRaw}" (use match, practice or other).`);
    }
    const status = statusValue(statusRaw);
    if (!status) {
      errors.push(`Unknown status "${statusRaw}" (use upcoming, live, completed, postponed or cancelled).`);
    }

    const resolveTeam = (rawName: string, label: string): string | null => {
      if (!rawName) return null;
      const id = teamIndex.get(normalizeKey(rawName));
      if (id === undefined) {
        errors.push(`${label} "${rawName}" was not found in Teams.`);
        return null;
      }
      if (id === null) {
        errors.push(`${label} "${rawName}" matches more than one team.`);
        return null;
      }
      return id;
    };
    const homeTeamId = resolveTeam(teamARaw, "Team A");
    const awayTeamId = resolveTeam(teamBRaw, "Team B");
    if (homeTeamId && awayTeamId && homeTeamId === awayTeamId) {
      errors.push("Team A and Team B must be different.");
    }
    const resolvedEntryType = entryType ?? "match";
    if (resolvedEntryType === "match" && (!teamARaw || !teamBRaw)) {
      if (!teamARaw) errors.push("Team A is required for a match.");
      if (!teamBRaw) errors.push("Team B is required for a match.");
    }
    if (resolvedEntryType !== "match" && !homeTeamId && !awayTeamId && !titleRaw) {
      errors.push("Add at least one team or a title for this entry.");
    }

    let tournamentId: string | null = defaultTournament?.id ?? null;
    if (tournamentRaw) {
      if (/^(general|none|no tournament|-)$/i.test(tournamentRaw)) {
        tournamentId = null;
      } else {
        const id = tournamentIndex.get(normalizeKey(tournamentRaw));
        if (id === undefined) {
          errors.push(`Tournament "${tournamentRaw}" was not found.`);
        } else if (id === null) {
          errors.push(`Tournament "${tournamentRaw}" matches more than one tournament.`);
        } else {
          tournamentId = id;
        }
      }
    }
    const tournament = tournamentId ? context.tournaments.find((item) => item.id === tournamentId) ?? null : null;

    const schedule = parseScheduleCell(cell("date"), cell("time"));
    if (schedule.error) errors.push(schedule.error);

    const format = (formatRaw || tournament?.format || "T20").toUpperCase();
    if (format.length > 40) errors.push("Format is too long (maximum 40 characters).");
    const ground =
      groundRaw ||
      context.defaultGround?.trim() ||
      tournament?.groundName ||
      (tournament?.venueName
        ? `${tournament.venueName}${tournament.venueCity ? `, ${tournament.venueCity}` : ""}`
        : "");
    if (ground.length > 200) errors.push("Ground is too long (maximum 200 characters).");
    if (titleRaw.length > 180) errors.push("Title is too long (maximum 180 characters).");
    if (matchNumberRaw.length > 40) errors.push("Match No. is too long (maximum 40 characters).");
    if (youtubeRaw && !isYouTubeUrl(youtubeRaw)) {
      errors.push("YouTube URL must be a valid youtube.com or youtu.be link.");
    }

    const key = fixtureKey(tournamentId, homeTeamId, awayTeamId, schedule.scheduledAt);
    let duplicate = false;
    let duplicateMessage: string | null = null;
    if (key) {
      if (existingKeys.has(key)) {
        duplicate = true;
        duplicateMessage = "A matching fixture already exists in the schedule.";
      } else if (seenKeys.has(key)) {
        duplicate = true;
        duplicateMessage = `Duplicate of row ${seenKeys.get(key)} in this file.`;
      } else {
        seenKeys.set(key, rowNumber);
      }
    }

    const payload: MatchImportRow | null =
      errors.length === 0 && entryType && status
        ? {
            rowNumber,
            tournamentId,
            homeTeamId,
            awayTeamId,
            venueId: null,
            matchNumber: matchNumberRaw || null,
            title: titleRaw || null,
            entryType,
            description: null,
            location: ground || null,
            format,
            status,
            scheduledAt: schedule.scheduledAt,
            youtubeLiveUrl: youtubeRaw || null,
          }
        : null;

    parsed.push({
      rowNumber,
      scheduledLabel: schedule.label,
      teamALabel: teamARaw || (homeTeamId ? "Team" : "—"),
      teamBLabel: teamBRaw || (awayTeamId ? "Team" : "—"),
      tournamentLabel: tournamentRaw || tournament?.name || "General",
      groundLabel: ground || "TBA",
      entryType: entryType ?? "match",
      status: status ?? "upcoming",
      duplicate,
      duplicateMessage,
      errors,
      payload,
    });
  }

  if (parsed.length === 0) {
    throw new Error("No match rows were found below the header row.");
  }
  return parsed;
}

export async function downloadScheduleTemplate(teams: Team[], tournaments: Tournament[]): Promise<void> {
  const XLSX = await import("xlsx");
  const sheet = XLSX.utils.aoa_to_sheet([[...SCHEDULE_TEMPLATE_HEADERS]]);
  sheet["!cols"] = [14, 11, 24, 24, 28, 30, 10, 11, 12, 11, 28, 36].map((width) => ({ wch: width }));

  const instructions = XLSX.utils.aoa_to_sheet([
    ["How to fill the match schedule sheet"],
    [],
    ["1. Fill one fixture per row on the 'Matches' sheet. Keep the header row unchanged."],
    ["2. Required columns: Date, Team A and Team B. All other columns are optional."],
    ["3. Dates: use YYYY-MM-DD (recommended), DD-MM-YYYY, DD/MM/YYYY, or a real Excel date cell."],
    ["4. Time: use HH:MM (24-hour) or 9:00 AM. Leave blank for a date-only entry."],
    ["5. Write TBD in Date if the fixture date is not decided yet."],
    ["6. Team A / Team B and Tournament must match existing names or short names exactly (case does not matter)."],
    ["7. If Tournament or Ground is blank, the defaults selected in the import dialog are used."],
    ["8. Type: match, practice or other. Status: upcoming, live, completed, postponed or cancelled."],
    ["9. Format: T20, T10, ODI, etc. If blank, the tournament format or T20 is used."],
    ["10. Rows with unknown teams, invalid values, duplicates or schedule conflicts are skipped and reported."],
    ["11. Extra columns such as Sr No, Day or Notes are ignored."],
    [],
    ["Tip: blank rows are ignored. You can preview every row before importing."],
  ]);
  instructions["!cols"] = [{ wch: 110 }];

  const reference = XLSX.utils.aoa_to_sheet([
    ["Teams", "", "Tournaments"],
    ...Array.from({ length: Math.max(teams.length, tournaments.length) }, (_, index) => [
      teams[index]?.name ?? "",
      teams[index]?.shortName && teams[index].shortName !== teams[index].name ? teams[index].shortName : "",
      tournaments[index]?.name ?? "",
    ]),
  ]);
  reference["!cols"] = [{ wch: 34 }, { wch: 14 }, { wch: 34 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Matches");
  XLSX.utils.book_append_sheet(workbook, instructions, "Instructions");
  XLSX.utils.book_append_sheet(workbook, reference, "Reference");
  XLSX.writeFile(workbook, "acticos-match-schedule-template.xlsx");
}
