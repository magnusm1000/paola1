import React, { useMemo, useState, useEffect } from 'react'
import { Study_Log } from '../types/db'
import { useTranslation } from '../hooks/useTranslation'

interface DailyOverviewProps {
    logs: Study_Log[]
    initialDate?: string
}

const isSameDay = (date1: Date, date2: Date) =>
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()

const formatDate = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const DailyOverview = ({ logs, initialDate }: DailyOverviewProps) => {
    const { t } = useTranslation()
    const [selectedDate, setSelectedDate] = useState<string>(initialDate ?? formatDate(new Date()))

    useEffect(() => {
        if (initialDate) setSelectedDate(initialDate)
    }, [initialDate])

    const selected = useMemo(() => {
        const [y, m, d] = selectedDate.split('-').map(Number)
        return new Date(y, m - 1, d)
    }, [selectedDate])

    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    const relativeLabel = useMemo(() => {
        if (isSameDay(selected, today)) return t.today
        if (isSameDay(selected, yesterday)) return t.yesterday
        return selected.toLocaleDateString(undefined, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
    }, [selected, t])

    const dayLogs = useMemo(
        () => logs.filter((log) => isSameDay(new Date(log.end), selected)),
        [logs, selected]
    )

    const totalSeconds = dayLogs.reduce((acc, log) => acc + log.duration, 0)
    const totalMinutes = Math.round(totalSeconds / 60)
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    const timeLabel = hours > 0
        ? `${hours} ${t.hoursShort} ${minutes} ${t.minutesShort}`
        : `${minutes} ${t.minutesShort}`

    const uniqueTasks = new Set(dayLogs.map((log) => log.exercise_id)).size
    const uniqueSheets = new Set(dayLogs.map((log) => log.sheet_id)).size
    const logCount = dayLogs.length

    return (
        <div className='col-span-2 p-3 border-green-700 border-2 mb-3'>
            <div className='flex justify-between items-center mb-4'>
                <h2 className='text-xl font-bold'>{t.dailyTitle}</h2>
                <input
                    type='date'
                    value={selectedDate}
                    max={formatDate(today)}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className='border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer'
                />
            </div>

            <div className='text-center text-lg text-gray-700 mb-4'>{relativeLabel}</div>

            {logCount === 0 ? (
                <div className='text-center text-gray-500 py-8'>{t.noActivityDay}</div>
            ) : (
                <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                    <div className='bg-green-50 border border-green-200 rounded-lg p-4 text-center'>
                        <div className='text-sm text-gray-600'>{t.dailyTimeSpent}</div>
                        <div className='text-3xl font-bold text-green-700 mt-1'>{timeLabel}</div>
                    </div>
                    <div className='bg-green-50 border border-green-200 rounded-lg p-4 text-center'>
                        <div className='text-sm text-gray-600'>{t.dailyTasksDone}</div>
                        <div className='text-3xl font-bold text-green-700 mt-1'>{uniqueTasks}</div>
                    </div>
                    <div className='bg-green-50 border border-green-200 rounded-lg p-4 text-center'>
                        <div className='text-sm text-gray-600'>{t.dailyLernaktivitaeten}</div>
                        <div className='text-3xl font-bold text-green-700 mt-1'>{uniqueSheets}</div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DailyOverview
