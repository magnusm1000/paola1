import React, { useMemo, useState } from "react";
import Calendar from "react-calendar";
import { Flag } from "lucide-react";
import { Study_Log } from "../types/db";
import { useTranslation } from "../hooks/useTranslation";

// Eine Frist eines Hauptthemas, die im Kalender als Fähnchen angezeigt wird.
export interface Deadline {
  date: string; // YYYY-MM-DD
  title: string;
}

interface MonthlyOverviewProps {
  logs: Study_Log[];
  deadlines?: Deadline[];
  onDayClick?: (dateKey: string) => void;
  activeStartDate?: Date;
  onActiveStartDateChange?: (date: Date) => void;
}

const formatDateKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Schwellwerte (Minuten) -> Heatmap-Level 0..5
const LEVEL_THRESHOLDS_MIN = [0, 1, 15, 30, 60, 120];

const MonthlyOverview = ({ logs, deadlines, onDayClick, activeStartDate, onActiveStartDateChange }: MonthlyOverviewProps) => {
  const { t, lang } = useTranslation();
  const now = new Date();
  const [internalActiveStart, setInternalActiveStart] = useState<Date>(new Date(now.getFullYear(), now.getMonth(), 1));
  const [showTwo, setShowTwo] = useState<boolean>(true);

  const activeStart = activeStartDate ?? internalActiveStart;
  const setActiveStart = (d: Date) => {
    if (onActiveStartDateChange) onActiveStartDateChange(d);
    else setInternalActiveStart(d);
  };

  const minutesByDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of logs) {
      const d = new Date(log.end);
      map.set(formatDateKey(d), (map.get(formatDateKey(d)) ?? 0) + log.duration / 60);
    }
    return map;
  }, [logs]);

  // Fristen pro Tag sammeln (ein Tag kann mehrere Hauptthemen-Fristen haben)
  const deadlinesByDay = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const d of deadlines ?? []) {
      if (!d.date) continue;
      const list = map.get(d.date) ?? [];
      list.push(d.title);
      map.set(d.date, list);
    }
    return map;
  }, [deadlines]);

  const intensityFor = (minutes: number): number => {
    let level = 0;
    for (let i = 0; i < LEVEL_THRESHOLDS_MIN.length; i++) {
      if (minutes >= LEVEL_THRESHOLDS_MIN[i]) level = i;
    }
    return level;
  };

  const locale = lang === "EN" ? "en-GB" : "de-DE";
  const maxDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  // activeStart ist aktueller monat
  // im double view wird der kalender einen monat früher verankert
  const displayStart = showTwo ? new Date(activeStart.getFullYear(), activeStart.getMonth() - 1, 1) : activeStart;

  return (
    <div className="col-span-2 p-3 border-green-700 border-2 mb-3">
      <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
        <h2 className="text-xl font-bold">{t.monthlyTitle}</h2>
        <button
          type="button"
          onClick={() => setShowTwo((v) => !v)}
          className="text-sm text-green-700 hover:font-semibold cursor-pointer"
        >
          {showTwo ? t.monthlyShowOne : t.monthlyShowTwo}
        </button>
      </div>

      <div className="flex justify-center">
        <Calendar
          className={`monthly-calendar monthly-calendar--${lang.toLowerCase()}`}
          locale={locale}
          calendarType="iso8601"
          showWeekNumbers
          showDoubleView={showTwo}
          showNeighboringMonth={!showTwo} // false wenn 2 monate ansicht, sonst doppelte wochen
          showFixedNumberOfWeeks={false}
          view="month"
          maxDetail="month"
          minDetail="year"
          maxDate={maxDate}
          activeStartDate={displayStart}
          onActiveStartDateChange={({ activeStartDate }) => {
            if (!activeStartDate) return;
            // im double view ist der anchor der linke vormonat,
            // der aktuelle monat ist also rechts
            const primary = showTwo
              ? new Date(activeStartDate.getFullYear(), activeStartDate.getMonth() + 1, 1)
              : new Date(activeStartDate.getFullYear(), activeStartDate.getMonth(), 1);
            setActiveStart(primary);
          }}
          tileClassName={({ date, view }) => {
            if (view !== "month") return null;
            const mins = minutesByDay.get(formatDateKey(date)) ?? 0;
            return `heatmap-level-${intensityFor(mins)}`;
          }}
          tileContent={({ date, view }) => {
            if (view !== "month") return null;
            const dateKey = formatDateKey(date);
            const mins = Math.round(minutesByDay.get(dateKey) ?? 0);
            const dueTitles = deadlinesByDay.get(dateKey);
            return (
              <>
                <span className="sr-only">{`${mins} ${t.minutesShort}`}</span>
                {dueTitles && dueTitles.length > 0 && (
                  <span
                    className="deadline-flag"
                    title={`${t.goalDueDate}: ${dueTitles.join(", ")}`}
                  >
                    <Flag className="h-3 w-3" fill="#dc2626" stroke="#ffffff" strokeWidth={2} />
                    <span className="sr-only">{`${t.goalDueDate}: ${dueTitles.join(", ")}`}</span>
                  </span>
                )}
              </>
            );
          }}
          onClickDay={(date) => onDayClick?.(formatDateKey(date))}
        />
      </div>

      <div className="flex items-center justify-between gap-4 mt-4 text-sm text-gray-600 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.4))" }}>
            <Flag className="h-3 w-3" fill="#dc2626" stroke="#ffffff" strokeWidth={2} />
          </span>
          <span>{t.monthlyDeadlineLegend}</span>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span>{t.monthlyLess}</span>
          {[0, 1, 2, 3, 4, 5].map((level) => (
            <div key={level} className={`w-6 h-6 rounded-md heatmap-level-${level}`} />
          ))}
          <span>{t.monthlyMore}</span>
        </div>
      </div>
    </div>
  );
};

export default MonthlyOverview;
