import { useEffect, useRef, useState, type DragEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";

import {
  AdminModal,
  adminButtonStyles as buttonStyles,
  adminFieldClass,
  adminLabelClass,
} from "@/components/admin/admin-ui";
import { api, type MatchImportResult, type MatchSummary, type Team, type Tournament } from "@/lib/api";
import {
  downloadScheduleTemplate,
  parseScheduleFile,
  type ParsedScheduleRow,
} from "@/lib/schedule-import";
import { cn } from "@/lib/utils";

type MatchImportModalProps = {
  open: boolean;
  onClose: () => void;
  token: string | null;
  teams: Team[];
  tournaments: Tournament[];
  existingMatches: MatchSummary[];
  initialTournamentId?: string;
  onImported: () => void;
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 500;

function statusBadge(row: ParsedScheduleRow) {
  if (row.errors.length > 0) {
    return { label: "Error", className: "border-red-200 bg-red-50 text-red-700" };
  }
  if (row.duplicate) {
    return { label: "Duplicate", className: "border-amber-200 bg-amber-50 text-amber-800" };
  }
  return { label: "Ready", className: "border-emerald-200 bg-emerald-50 text-emerald-700" };
}

function rowMessage(row: ParsedScheduleRow): string | null {
  if (row.errors.length > 0) return row.errors.join(" ");
  if (row.duplicate) return row.duplicateMessage;
  return null;
}

export function MatchImportModal({
  open,
  onClose,
  token,
  teams,
  tournaments,
  existingMatches,
  initialTournamentId,
  onImported,
}: MatchImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<ParsedScheduleRow[]>([]);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [defaultTournamentId, setDefaultTournamentId] = useState("");
  const [defaultGround, setDefaultGround] = useState("");
  const [templateBusy, setTemplateBusy] = useState(false);
  const [importing, setImporting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<MatchImportResult | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const parseSequence = useRef(0);

  useEffect(() => {
    if (!open) return;
    parseSequence.current += 1;
    setFile(null);
    setRows([]);
    setParsing(false);
    setParseError(null);
    setSubmitError(null);
    setResult(null);
    setDefaultTournamentId(initialTournamentId ?? "");
    setDefaultGround("");
    if (inputRef.current) inputRef.current.value = "";
  }, [open, initialTournamentId]);

  const parseWith = async (nextFile: File, tournamentId: string, ground: string) => {
    const sequence = ++parseSequence.current;
    setParsing(true);
    setParseError(null);
    setRows([]);
    try {
      const parsed = await parseScheduleFile(nextFile, {
        teams,
        tournaments,
        existingMatches,
        defaultTournamentId: tournamentId || undefined,
        defaultGround: ground,
      });
      if (sequence !== parseSequence.current) return;
      setRows(parsed);
    } catch (caught) {
      if (sequence !== parseSequence.current) return;
      setParseError(caught instanceof Error ? caught.message : "Unable to read the spreadsheet.");
    } finally {
      if (sequence === parseSequence.current) setParsing(false);
    }
  };

  const handleFile = (nextFile: File | undefined) => {
    if (!nextFile) return;
    setResult(null);
    setSubmitError(null);
    if (!/\.(xlsx|xls|csv)$/i.test(nextFile.name)) {
      setFile(null);
      setRows([]);
      setParseError("Choose an Excel workbook (.xlsx, .xls) or a CSV file.");
      return;
    }
    if (nextFile.size > MAX_FILE_BYTES) {
      setFile(null);
      setRows([]);
      setParseError("The file is larger than 5 MB. Split the schedule into smaller sheets.");
      return;
    }
    setFile(nextFile);
    void parseWith(nextFile, defaultTournamentId, defaultGround);
  };

  const handleDefaultTournament = (value: string) => {
    setDefaultTournamentId(value);
    setResult(null);
    if (file) void parseWith(file, value, defaultGround);
  };

  const handleDefaultGround = (value: string) => {
    setDefaultGround(value);
    setResult(null);
    if (file) void parseWith(file, defaultTournamentId, value);
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const handleDownloadTemplate = async () => {
    setTemplateBusy(true);
    setParseError(null);
    try {
      await downloadScheduleTemplate(teams, tournaments);
    } catch (caught) {
      setParseError(caught instanceof Error ? caught.message : "Unable to create the Excel template.");
    } finally {
      setTemplateBusy(false);
    }
  };

  const readyRows = rows.filter((row) => row.errors.length === 0 && !row.duplicate && row.payload);
  const errorCount = rows.filter((row) => row.errors.length > 0).length;
  const duplicateCount = rows.filter((row) => row.errors.length === 0 && row.duplicate).length;
  const tooManyRows = readyRows.length > MAX_ROWS;

  const handleImport = async () => {
    if (!token || readyRows.length === 0 || tooManyRows) return;
    setImporting(true);
    setSubmitError(null);
    try {
      const response = await api.importMatches(
        token,
        readyRows.map((row) => row.payload!),
      );
      setResult(response);
      if (response.created > 0) onImported();
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : "Unable to import the schedule.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <AdminModal
      open={open}
      title="Import Match Schedule"
      description="Upload an Excel sheet to add multiple fixtures at once. Every row is checked before anything is saved."
      onClose={onClose}
      size="lg"
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">Use the ACTICOS schedule template</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
              Columns: Date, Time, Team A, Team B, Tournament, Ground, Format, Type, Status, Match No., Title and
              YouTube URL. Only Date, Team A and Team B are required.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleDownloadTemplate()}
            disabled={templateBusy}
            className={buttonStyles({ variant: "outline", size: "sm", className: "shrink-0" })}
          >
            {templateBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            Download template
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="import-default-tournament" className={adminLabelClass}>
              Default tournament
            </label>
            <select
              id="import-default-tournament"
              value={defaultTournamentId}
              onChange={(event) => handleDefaultTournament(event.target.value)}
              disabled={Boolean(result)}
              className={adminFieldClass}
            >
              <option value="">General / no tournament</option>
              {tournaments.map((tournament) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="import-default-ground" className={adminLabelClass}>
              Default ground / venue
            </label>
            <input
              id="import-default-ground"
              value={defaultGround}
              onChange={(event) => handleDefaultGround(event.target.value)}
              disabled={Boolean(result)}
              placeholder="Used when the Ground column is blank"
              className={adminFieldClass}
            />
          </div>
        </div>
        <p className="-mt-3 text-[11px] leading-relaxed text-ink-soft">
          Values in the sheet override these defaults. Leave Ground blank to use the tournament ground when one is set.
        </p>

        <input
          ref={inputRef}
          id="schedule-import-file"
          type="file"
          accept=".xlsx,.xls,.csv"
          className="sr-only"
          onChange={(event) => handleFile(event.target.files?.[0])}
          disabled={Boolean(result)}
        />
        <label
          htmlFor="schedule-import-file"
          onDragOver={(event) => {
            event.preventDefault();
            if (!result) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            if (result) {
              event.preventDefault();
              return;
            }
            handleDrop(event);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-5 py-7 text-center transition-colors",
            dragging ? "border-ink bg-accent/20" : "border-line bg-white hover:border-ink/50 hover:bg-surface/40",
            result && "pointer-events-none opacity-60",
          )}
        >
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-accent/25 text-ink">
            {parsing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-5 w-5" strokeWidth={1.75} />
            )}
          </span>
          <span className="mt-3 text-sm font-semibold text-ink">
            {parsing ? "Reading spreadsheet…" : file ? file.name : "Choose an Excel file or drop it here"}
          </span>
          <span className="mt-1 text-xs text-ink-soft">
            {file ? "Click to replace this file" : "Supports .xlsx, .xls and .csv (up to 5 MB, 500 fixtures)"}
          </span>
        </label>

        {parseError ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {parseError}
          </div>
        ) : null}

        {result ? (
          <div
            className={cn(
              "rounded-xl border p-4 text-sm",
              result.created > 0
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-900",
            )}
          >
            <p className="flex items-start gap-2 font-semibold">
              {result.created > 0 ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>
                {result.created > 0
                  ? `${result.created} ${result.created === 1 ? "fixture" : "fixtures"} added to the schedule.`
                  : "No fixtures were added."}
                {result.skipped.length > 0 ? ` ${result.skipped.length} row${result.skipped.length === 1 ? "" : "s"} skipped.` : ""}
              </span>
            </p>
            {result.skipped.length > 0 ? (
              <ul className="mt-2 max-h-36 space-y-1 overflow-y-auto pl-6 text-xs">
                {result.skipped.map((item) => (
                  <li key={`${item.rowNumber}-${item.message}`} className="list-disc">
                    Row {item.rowNumber}: {item.message}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {submitError ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {submitError}
          </div>
        ) : null}

        {rows.length > 0 && !parsing ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">Preview</p>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-700">
                  {readyRows.length} ready
                </span>
                {duplicateCount > 0 ? (
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
                    {duplicateCount} duplicate
                  </span>
                ) : null}
                {errorCount > 0 ? (
                  <span className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-red-700">
                    {errorCount} with errors
                  </span>
                ) : null}
              </div>
            </div>
            {tooManyRows ? (
              <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                This sheet has {readyRows.length} importable rows. The limit is {MAX_ROWS} per import — split it into
                smaller files.
              </p>
            ) : null}
            <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-line">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 bg-surface text-[11px] text-ink-soft">
                  <tr>
                    <th className="px-3 py-2 font-medium">Row</th>
                    <th className="px-3 py-2 font-medium">Date &amp; time</th>
                    <th className="px-3 py-2 font-medium">Fixture</th>
                    <th className="px-3 py-2 font-medium">Tournament / Ground</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const badge = statusBadge(row);
                    const message = rowMessage(row);
                    return (
                      <tr key={row.rowNumber} className="border-t border-line align-top">
                        <td className="px-3 py-2.5 tabular-nums text-ink-soft">{row.rowNumber}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-ink">{row.scheduledLabel}</td>
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-ink">
                            {row.teamALabel} vs {row.teamBLabel}
                          </p>
                          <p className="mt-0.5 text-[11px] capitalize text-ink-soft">
                            {row.entryType} · {row.status}
                          </p>
                          {message ? (
                            <p className={cn("mt-1 text-[11px]", row.errors.length > 0 ? "text-red-600" : "text-amber-700")}>
                              {message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="text-ink">{row.tournamentLabel}</p>
                          <p className="mt-0.5 text-[11px] text-ink-soft">{row.groundLabel}</p>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={cn("inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium", badge.className)}>
                            {badge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col-reverse items-stretch gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-soft">
            Duplicate and conflicting fixtures are skipped and listed with their row numbers.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClose}
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              {result ? "Done" : "Cancel"}
            </button>
            {!result ? (
              <button
                type="button"
                onClick={() => void handleImport()}
                disabled={importing || parsing || readyRows.length === 0 || tooManyRows || !token}
                className={buttonStyles({ size: "md", className: "whitespace-nowrap" })}
              >
                {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {importing
                  ? "Importing…"
                  : `Import ${readyRows.length} ${readyRows.length === 1 ? "match" : "matches"}`}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </AdminModal>
  );
}
