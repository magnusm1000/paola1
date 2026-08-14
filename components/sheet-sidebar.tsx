"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { Exercise_Sheet } from "../types/db";
import { useTranslation } from "../hooks/useTranslation";
import { sheetPhase, sortSheetsBySchedule, normalizeSheetDate, SheetPhase } from "../utils/sheetSchedule";

// Seitenmenü mit allen Blättern eines Kurses. Zweck: schneller Zugriff auf ältere
// Blätter, ohne sich per URL durchzuklicken: aktuelles Blatt im Fokus, ältere
// darunter, kommende gesperrt.
// (Der Klausurvorbereitungs-Modus ist vorerst raus - eine Liste reicht. Die
// Texte dafür stehen weiter in utils/translations.ts.)
const COLLAPSED_KEY = "sheetSidebarCollapsed";

interface SheetSidebarProps {
  sheets: Exercise_Sheet[];
  currentSheetId: number;
}

const formatShortDate = (value: string | null | undefined): string | null => {
  const iso = normalizeSheetDate(value);
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
};

export default function SheetSidebar({ sheets, currentSheetId }: SheetSidebarProps) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);

  // Ein-/ausgeklappt merken, damit die Wahl beim Blattwechsel erhalten bleibt
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1");
    } catch {
      // localStorage kann fehlen
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // ignorieren
      }
      return next;
    });
  };

  const { past, current, future } = useMemo(() => {
    const sorted = sortSheetsBySchedule(sheets);
    const byPhase = (phase: SheetPhase) => sorted.filter((s) => sheetPhase(s) === phase);
    // Blätter ohne Datum zählen als aktuell bearbeitbar
    return {
      past: byPhase("past"),
      current: [...byPhase("active"), ...byPhase("undated")],
      future: byPhase("future"),
    };
  }, [sheets]);

  if (sheets.length === 0) return null;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={toggleCollapsed}
        title={t.sheetSidebarShow}
        aria-label={t.sheetSidebarShow}
        className="flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-md border bg-white text-gray-600 shadow-sm hover:bg-gray-50 md:sticky md:top-24"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    );
  }

  // Eine Blattzeile. Zukünftige Blätter sind gesperrt und nicht verlinkt.
  const renderItem = (sheet: Exercise_Sheet, locked: boolean) => {
    const isCurrent = sheet.id === currentSheetId;
    const date = formatShortDate(sheet.valid_from);
    const inner = (
      <span className="flex w-full items-center justify-between gap-2">
        <span className="truncate">{sheet.title}</span>
        {locked ? (
          <Lock className="h-3.5 w-3.5 shrink-0 text-gray-400" />
        ) : (
          date && <span className="shrink-0 text-xs text-gray-400">{date}</span>
        )}
      </span>
    );

    const base = "block rounded-md px-3 py-2 text-sm font-normal";
    if (locked) {
      return (
        <li key={sheet.id}>
          <span className={`${base} cursor-not-allowed text-gray-400`} title={t.sheetLockedTitle}>
            {inner}
          </span>
        </li>
      );
    }
    return (
      <li key={sheet.id}>
        <Link
          href={`/self_assessment/sheet/${sheet.id}`}
          className={`${base} ${
            isCurrent ? "bg-green-100 font-medium text-green-800" : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          {inner}
        </Link>
      </li>
    );
  };

  const section = (title: string, items: Exercise_Sheet[], locked = false) =>
    items.length > 0 && (
      <div className="mb-4">
        <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">{title}</p>
        <ul className="space-y-0.5">{items.map((s) => renderItem(s, locked))}</ul>
      </div>
    );

  return (
    <aside className="w-full shrink-0 self-start rounded-lg border bg-white p-3 shadow-sm md:sticky md:top-24 md:w-56">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-700">{t.sheetSidebarTitle}</span>
        <button
          type="button"
          onClick={toggleCollapsed}
          title={t.sheetSidebarHide}
          aria-label={t.sheetSidebarHide}
          className="rounded p-1 text-gray-500 hover:bg-gray-100"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {section(t.sheetSidebarCurrent, current)}
      {section(t.sheetSidebarEarlier, past)}
      {section(t.sheetSidebarUpcoming, future, true)}
    </aside>
  );
}
