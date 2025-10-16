import React, { useEffect, useState } from 'react'
import { Study_Log } from '../types/db'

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

const Timeline = ({ logs, mock = false }: TimelineProps) => {
    const [unit, setUnit] = useState<Unit>('logs')
    const [values, setValues] = useState<number[]>([])
    const daysToToday = [6, 5, 4, 3, 2, 1, 0]
    const oneDay = 86400000
    const today = mock ? 1727481600000 : Date.now()

    // 1day = 1000ms/s * 60s/min * 60min/h * 24h/day * 1day = 86.400.000

    const lastSevenDays = daysToToday.map((days) => (today - (days * oneDay)))
    const lastSevenWeekdays = lastSevenDays.map((d) => {
        return new Date(d).toLocaleDateString('en-US', { weekday: 'short' })
    })

    const hits = lastSevenDays.map(
        (day) => logs.filter(
            (log) => isSameDay(log.end, day)
        )
    )

    useEffect(() => {
        setValues(hits.map((dayLogs) => getValue(dayLogs, unit)))
    }, [unit, hits])

    const max = Math.max(...values)
    const scaleMax = max + 5 - max % 5


    return (
        <div className='col-span-2 p-3 border-green-700 border-2 mb-3'>
            <h2 className='text-xl font-bold text-center'>Wöchentliche Übersicht</h2>
            <div className='flex justify-evenly'>
                {units.map((unitOption, i) =>
                    <button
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
            <div className='text-center'>{unit} / Tag (Letzte sieben Tage)</div>

        </div>

    )
}

export default Timeline