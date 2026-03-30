import React, { useState, useMemo } from 'react'
import { Study_Log } from '../types/db'
import { ChevronDown } from 'lucide-react'

interface TimelineProps {
    logs: Study_Log[]
    mock?: boolean
}

type Unit = "logs" | "minutes" | "exercises" | "sheets"

const units: Unit[] = ["logs", "minutes", "exercises", "sheets"];

const isSameDay = (date1: string | number | Date, date2: string | number | Date) => {
    const d1 = new Date(date1)
    const d2 = new Date(date2)

    return d1.getUTCFullYear() === d2.getUTCFullYear() &&
        d1.getUTCMonth() === d2.getUTCMonth() &&
        d1.getUTCDate() === d2.getUTCDate()
}

const getValue = (dayLogs: Study_Log[], unit: Unit) => {
    var value: number = 0
    switch (unit) {
        case 'logs':
            value = dayLogs.length
            break
        case 'exercises':
            let exerciseIDs = new Set(dayLogs.map((log) => log.exercise_id))
            value = [...exerciseIDs].length
            break
        case 'sheets':
            let sheetIDs = new Set(dayLogs.map((log) => log.sheet_id))
            value = [...sheetIDs].length
            break
        case 'minutes':
            for (let log of dayLogs) {
                value += log.duration / 60
            }
            break

    }
    return value

}

// Helper: den montag einer woche holen, die "weeksAgo" wochen zurückliegt
const getWeekStart = (weeksAgo: number, referenceDate: number): Date => {
    const now = new Date(referenceDate);
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const monday = new Date(now);
    monday.setDate(now.getDate() - diff - (weeksAgo * 7));
    monday.setHours(0, 0, 0, 0);
    return monday;
};

// Helper: den sonntag einer woche holen, die am "monday" beginnt
const getWeekEnd = (monday: Date): Date => {
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    return sunday;
};

// Helper: Wochentag-Label formatieren
const formatWeekLabel = (weekStart: Date, isCurrentWeek: boolean): string => {
    if (isCurrentWeek) {
        return 'Diese Woche';
    }
    const weekEnd = getWeekEnd(weekStart);
    const startStr = `${weekStart.getDate()}.${weekStart.getMonth() + 1}`;
    const endStr = `${weekEnd.getDate()}.${weekEnd.getMonth() + 1}`;
    return `${startStr} - ${endStr}`;
};

interface WeekOption {
    value: number;
    label: string;
    weekStart: Date;
    hasData: boolean;
}

const Timeline = ({ logs, mock = false }: TimelineProps) => {
    const [unit, setUnit] = useState<Unit>('logs')
    const [selectedWeekOffset, setSelectedWeekOffset] = useState<number>(0)

    const daysToToday = [6, 5, 4, 3, 2, 1, 0]
    const oneDay = 86400000
    const today = mock ? 1727481600000 : Date.now()

    // Helper: schauen, ob in der gegebenen Woche Daten vorhanden sind
    const weekHasData = (weekStart: Date, weekEnd: Date): boolean => {
        return logs.some(log => {
            const logDate = new Date(log.end);
            return logDate >= weekStart && logDate <= weekEnd;
        });
    };

    // Generiere die Wochen-Auswahloptionen
    const weekOptions: WeekOption[] = useMemo(() => {
        const options: WeekOption[] = [];
        // Show up to 8 weeks back
        for (let i = 0; i < 8; i++) {
            const weekStart = getWeekStart(i, today);
            const weekEnd = getWeekEnd(weekStart);
            options.push({
                value: i,
                label: formatWeekLabel(weekStart, i === 0),
                weekStart,
                hasData: weekHasData(weekStart, weekEnd),
            });
        }
        return options;
    }, [today, logs]);

    // Berechne das Ende der ausgewählten Woche
    const selectedWeekEnd = useMemo(() => {
        const weekStart = getWeekStart(selectedWeekOffset, today);
        const weekEnd = getWeekEnd(weekStart);
        return weekEnd.getTime();
    }, [selectedWeekOffset, today]);

    // 1day = 1000ms/s * 60s/min * 60min/h * 24h/day * 1day = 86.400.000

    const lastSevenDays = useMemo(
        () => daysToToday.map((days) => (selectedWeekEnd - (days * oneDay))),
        [selectedWeekEnd]
    )
    const lastSevenWeekdays = lastSevenDays.map((d) => {
        return new Date(d).toLocaleDateString('de-DE', { weekday: 'short' })
    })

    const values = useMemo(() => {
        const hits = lastSevenDays.map(
            (day) => logs.filter((log) => isSameDay(log.end, day))
        )
        return hits.map((dayLogs) => getValue(dayLogs, unit))
    }, [unit, logs, lastSevenDays])

    const max = Math.max(...values)
    const scaleMax = max + 5 - max % 5

    const selectedWeekLabel = selectedWeekOffset === 0
        ? 'Letzte sieben Tage'
        : formatWeekLabel(getWeekStart(selectedWeekOffset, today), false);

    return (
        <div className='col-span-2 p-3 border-green-700 border-2 mb-3'>
            <div className='flex justify-between items-center mb-2'>
                <h2 className='text-xl font-bold'>Wöchentliche Übersicht</h2>
                <div className='relative inline-block'>
                    <select
                        value={selectedWeekOffset}
                        onChange={(e) => setSelectedWeekOffset(parseInt(e.target.value))}
                        className='appearance-none bg-white border border-gray-300 rounded-md px-3 py-1.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer'
                    >
                        {weekOptions.map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                                disabled={!option.hasData}
                                className={!option.hasData ? 'text-gray-400' : ''}
                                style={!option.hasData ? { color: '#9ca3af' } : {}}
                            >
                                {option.label}{!option.hasData ? ' (keine Daten)' : ''}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className='absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-gray-500' />
                </div>
            </div>
            <div className='flex justify-evenly'>
                {units.map((unitOption, i) =>
                    <button
                        key={i}
                        className={'cursor-pointer text-green-700 hover:font-semibold' + (unit === unitOption ? ' font-semibold' : '')}
                        onClick={() => setUnit(unitOption)}
                    >
                        {unitOption}
                    </button>
                )}
            </div>
            <div className={'flex justify-around mt-3' + (values ? '' : ' hidden')}>
                {values.map((value, i) => {
                    const progressPercentage = (value / scaleMax) * 100
                    return (
                        <div className='w-4 bg-stone-400 h-64 flex flex-col relative mb-5' key={i}>
                            <div className='text-center text-sm absolute w-4 -bottom-5'>
                                <p className='text-stone-200'>{Math.round(value)}</p>
                                <p className='text-stone-400'>{lastSevenWeekdays[i]}</p>
                            </div>
                            <div
                                className='bg-green-700 w-4 mt-auto'
                                style={{ height: `${Math.min(progressPercentage, 100)}%` }}
                            ></div>

                        </div>
                    )
                }

                )}
            </div>
            <div className='text-center'>{unit} / Tag ({selectedWeekLabel})</div>

        </div>

    )
}

export default Timeline
