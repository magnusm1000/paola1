import { Exercise_Sheet } from "../types/db";

// Zeitgesteuerte Auswahl der Übungsblätter.
// exercise_sheet.valid_from / valid_until sind als Datums-Strings (ISO YYYY-MM-DD)
// hinterlegt. Diese Helfer entscheiden anhand des heutigen Datums, welches Blatt
// "aktuell" ist, welches das vorherige ist und ob ein Blatt noch gesperrt (zukünftig) ist.
// Blätter ohne Datum fallen auf die id-Reihenfolge zurück (abwärtskompatibel).

export type SheetPhase = "active" | "past" | "future" | "undated";

// Heutiges Datum als lokaler ISO-Tag (YYYY-MM-DD). ISO-Datums-Strings lassen sich
// direkt lexikografisch vergleichen, daher genügt Tagesgenauigkeit ohne Zeitzonen-Fallen.
export function todayISODate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Beliebigen gespeicherten Wert auf einen ISO-Tag (YYYY-MM-DD) normalisieren oder null.
export function normalizeSheetDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;
  return todayISODate(new Date(ms));
}

// Phase eines Blattes relativ zu heute bestimmen.
export function sheetPhase(sheet: Exercise_Sheet, todayISO: string = todayISODate()): SheetPhase {
  const from = normalizeSheetDate(sheet.valid_from);
  const until = normalizeSheetDate(sheet.valid_until);
  if (!from && !until) return "undated";
  if (from && todayISO < from) return "future";
  if (until && todayISO > until) return "past";
  return "active";
}

// Sortiert nach geplantem Startdatum (valid_from) aufsteigend; datumslose Blätter
// ans Ende, Gleichstand über die id.
export function sortSheetsBySchedule(sheets: Exercise_Sheet[]): Exercise_Sheet[] {
  return [...sheets].sort((a, b) => {
    const fa = normalizeSheetDate(a.valid_from);
    const fb = normalizeSheetDate(b.valid_from);
    if (fa && fb) return fa !== fb ? (fa < fb ? -1 : 1) : a.id - b.id;
    if (fa && !fb) return -1;
    if (!fa && fb) return 1;
    return a.id - b.id;
  });
}

// Das für heute "aktuelle" Blatt wählen: bevorzugt ein aktives Blatt (bei
// Überlappung das zuletzt gestartete), sonst das jüngste vergangene, sonst das
// erste in der geplanten Reihenfolge (kommendes/datumsloses Blatt).
export function pickCurrentSheet(
  sheets: Exercise_Sheet[],
  todayISO: string = todayISODate()
): Exercise_Sheet | null {
  if (sheets.length === 0) return null;
  const sorted = sortSheetsBySchedule(sheets);
  const active = sorted.filter((s) => sheetPhase(s, todayISO) === "active");
  if (active.length > 0) return active[active.length - 1];
  const past = sorted.filter((s) => sheetPhase(s, todayISO) === "past");
  if (past.length > 0) return past[past.length - 1];
  return sorted[0];
}

// Das in der geplanten Reihenfolge unmittelbar vor dem aktuellen Blatt liegende Blatt.
export function pickPreviousSheet(sheets: Exercise_Sheet[], currentId: number): Exercise_Sheet | null {
  const sorted = sortSheetsBySchedule(sheets);
  const idx = sorted.findIndex((s) => s.id === currentId);
  return idx > 0 ? sorted[idx - 1] : null;
}
