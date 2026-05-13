import React, { useMemo, useState } from 'react'
import { Study_Log } from '../types/db'
import { useTranslation } from '../hooks/useTranslation'

interface MonthlyOverviewProps {
    logs: Study_Log[]
    onDayClick?: (dateKey: string) => void
}

const formatDateKey = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// gleichen farben wie bei der aktivitätien übersicht
const INTENSITY_CLASSES = [
    'bg-gray-100',
    'mood-miserabel',
    'mood-schlecht',
    'mood-normal',
    'mood-gut',
    'mood-perfekt',
]

// threshholds für minuten
const LEVEL_THRESHOLDS_MIN = [0, 1, 15, 30, 60, 120]

const MonthlyOverview = ({ logs, onDayClick }: MonthlyOverviewProps) => {
    const { t } = useTranslation()
    const now = new Date()
    const [year, setYear] = useState<number>(now.getFullYear())
    const [month, setMonth] = useState<number>(now.getMonth())

    const monthNames = [
        t.monthJan, t.monthFeb, t.monthMar, t.monthApr, t.monthMay, t.monthJun,
        t.monthJul, t.monthAug, t.monthSep, t.monthOct, t.monthNov, t.monthDec,
    ]

    const weekdayLabels = [
        t.weekdayMon, t.weekdayTue, t.weekdayWed,
        t.weekdayThu, t.weekdayFri, t.weekdaySat, t.weekdaySun,
    ]

    const minutesByDay = useMemo(() => {
        const map = new Map<string, number>()
        for (const log of logs) {
            const d = new Date(log.end)
            const key = formatDateKey(d)
            map.set(key, (map.get(key) ?? 0) + log.duration / 60)
        }
        return map
    }, [logs])

    const intensityFor = (minutes: number): number => {
        let level = 0
        for (let i = 0; i < LEVEL_THRESHOLDS_MIN.length; i++) {
            if (minutes >= LEVEL_THRESHOLDS_MIN[i]) level = i
        }
        return level
    }

    // kalendar-artige reihen
    const rows = useMemo(() => {
        const firstOfMonth = new Date(year, month, 1)
        // montag=0,...,sonntag=6
        const leadingBlanks = (firstOfMonth.getDay() + 6) % 7
        const daysInMonth = new Date(year, month + 1, 0).getDate()

        const cells: (Date | null)[] = []
        for (let i = 0; i < leadingBlanks; i++) cells.push(null)
        for (let day = 1; day <= daysInMonth; day++) {
            cells.push(new Date(year, month, day))
        }
        while (cells.length % 7 !== 0) cells.push(null)

        const weeks: (Date | null)[][] = []
        for (let i = 0; i < cells.length; i += 7) {
            weeks.push(cells.slice(i, i + 7))
        }
        return weeks
    }, [year, month])

    const yearOptions = useMemo(() => {
        const years: number[] = []
        for (let y = now.getFullYear() - 4; y <= now.getFullYear(); y++) years.push(y)
        return years
    }, [now])

    const goPrev = () => {
        if (month === 0) {
            setMonth(11)
            setYear(year - 1)
        } else {
            setMonth(month - 1)
        }
    }

    const goNext = () => {
        const isCurrent = year === now.getFullYear() && month === now.getMonth()
        if (isCurrent) return
        if (month === 11) {
            setMonth(0)
            setYear(year + 1)
        } else {
            setMonth(month + 1)
        }
    }

    const canGoNext = !(year === now.getFullYear() && month === now.getMonth())

    return (
        <div className='col-span-2 p-3 border-green-700 border-2 mb-3'>
            <div className='flex justify-between items-center mb-4'>
                <h2 className='text-xl font-bold'>{t.monthlyTitle}</h2>
                <div className='flex items-center gap-2'>
                    <button
                        onClick={goPrev}
                        className='px-2 py-1 text-green-700 hover:font-semibold cursor-pointer'
                        aria-label='previous month'
                    >
                        &lt;
                    </button>
                    <select
                        value={month}
                        onChange={(e) => setMonth(parseInt(e.target.value))}
                        className='border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer'
                    >
                        {monthNames.map((name, i) => (
                            <option key={i} value={i}>{name}</option>
                        ))}
                    </select>
                    <select
                        value={year}
                        onChange={(e) => setYear(parseInt(e.target.value))}
                        className='border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer'
                    >
                        {yearOptions.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                    <button
                        onClick={goNext}
                        disabled={!canGoNext}
                        className={'px-2 py-1 cursor-pointer ' + (canGoNext ? 'text-green-700 hover:font-semibold' : 'text-gray-300 cursor-not-allowed')}
                        aria-label='next month'
                    >
                        &gt;
                    </button>
                </div>
            </div>

            <div className='overflow-x-auto pb-2 flex justify-center'>
                <div>
                    <div className='flex gap-2 text-sm font-semibold text-gray-500 mb-2'>
                        {weekdayLabels.map((wd, i) => (
                            <div key={i} className='w-10 text-center'>{wd}</div>
                        ))}
                    </div>
                    <div className='flex flex-col gap-2'>
                        {rows.map((week, ri) => (
                            <div key={ri} className='flex gap-2'>
                                {week.map((date, ci) => {
                                    if (!date) {
                                        return <div key={ci} className='w-10 h-10' />
                                    }
                                    const key = formatDateKey(date)
                                    const mins = minutesByDay.get(key) ?? 0
                                    const level = intensityFor(mins)
                                    const tooltip = `${date.toLocaleDateString()}: ${Math.round(mins)} ${t.minutesShort}`
                                    const textColor = level === 0 ? 'text-gray-500' : 'text-white'
                                    const clickable = !!onDayClick
                                    return (
                                        <div
                                            key={ci}
                                            role={clickable ? 'button' : undefined}
                                            tabIndex={clickable ? 0 : undefined}
                                            onClick={clickable ? () => onDayClick!(key) : undefined}
                                            onKeyDown={clickable ? (e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault()
                                                    onDayClick!(key)
                                                }
                                            } : undefined}
                                            className={`w-10 h-10 rounded-md flex items-start justify-end p-1 text-xs font-semibold ${textColor} ${INTENSITY_CLASSES[level]} ${clickable ? 'cursor-pointer hover:ring-2 hover:ring-green-500 focus:outline-none focus:ring-2 focus:ring-green-500' : ''}`}
                                            title={tooltip}
                                        >
                                            {date.getDate()}
                                        </div>
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className='flex items-center justify-end gap-2 mt-4 text-sm text-gray-600'>
                <span>{t.monthlyLess}</span>
                {INTENSITY_CLASSES.map((cls, i) => (
                    <div key={i} className={'w-6 h-6 rounded-md ' + cls} />
                ))}
                <span>{t.monthlyMore}</span>
            </div>
        </div>
    )
}

export default MonthlyOverview
