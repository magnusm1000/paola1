import React, { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { Exercise_Log, Exercise_Sheet, Study_Log } from '../types/db'
import { FullExerciseLog } from '../types/logs';
import { Check, X, ThumbsUp, ThumbsDown, Minus, Bookmark } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useTranslation } from '../hooks/useTranslation';

interface SheetOverviewProps {
    logs: Study_Log[]
}

type Unit = "logs" | "minutes"

const units: Unit[] = ["logs", "minutes"];

const getValue = (exerciseLogs: Study_Log[], unit: Unit) => {
    var value: number = 0
    switch (unit) {
        case 'logs':
            value = exerciseLogs.length
            break
        case 'minutes':
            for (let log of exerciseLogs) {
                value += log.duration / 60
            }
            break

    }
    return value

}



// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getSheetData, updateSheetRating } from '@/services/sheetService';

const moods = [
    { name: "perfekt", color: "teal", meaning: "Sehr gut / Alles klar", short: "top" },
    { name: "gut", color: "green", meaning: "Gut", short: "gut" },
    { name: "normal", color: "yellow", meaning: "Befriedigend / Einige Herausforderungen", short: "okay" },
    { name: "schlecht", color: "amber", meaning: "Ausreichend / Großteil geschafft", short: "schlecht" },
    { name: "miserabel", color: "red", meaning: "Durchgefallen / Das meiste nicht geschafft", short: "mies" },
    { name: "neutral", color: "grey", meaning: "Durchgefallen / Das meiste nicht geschafft", short: "neutral" }
];

const SheetOverview = ({ logs }: SheetOverviewProps) => {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const router = useRouter()
    const { t } = useTranslation()
    const sheetIDs = useMemo(() => [...new Set(logs.map((log) => log.sheet_id))], [logs])

    const [selectedSheetId, setSelectedSheetId] = useState<number | null>(null)
    const [sheet, setSheet] = useState<Exercise_Sheet>()
    const [fullExerciseLogs, setFullExerciseLogs] = useState<FullExerciseLog[]>([])
    const [values, setValues] = useState<number[]>([])
    const [unit, setUnit] = useState<Unit>('minutes')
    const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set())

    const isEditable = useMemo(() => {
        const fourteenDaysAgo = Date.now() - 14 * 24 * 60 * 60 * 1000
        return logs.some(log => log.sheet_id === selectedSheetId && new Date(log.end).getTime() > fourteenDaysAgo)
    }, [logs, selectedSheetId])

    useEffect(() => {
        if (sheetIDs.length > 0 && selectedSheetId === null) {
            setSelectedSheetId(sheetIDs[sheetIDs.length - 1])
        }
    }, [sheetIDs])

    useEffect(() => {
        if (!selectedSheetId) return;

        const fetchSheet = async () => {
            try {
                const response = await fetch(`${rootURL}/paola/api/sheet/${selectedSheetId}`)
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
                const data = await response.json()
                setSheet(data.sheet)
            } catch (err) {
                console.error('Error loading sheet: ', err)
            }
        }

        const fetchExercises = async () => {
            try {
                const response = await fetch(`${rootURL}/paola/api/exercise/withLogs/${selectedSheetId}`)
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
                const data = await response.json()
                setFullExerciseLogs(data.fullExerciseLogs)
            } catch (err) {
                console.error('Error loading exercises: ', err)
            }
        }

        fetchSheet();
        fetchExercises();
    }, [selectedSheetId])

    useEffect(() => {
        if (fullExerciseLogs) {
            setValues(fullExerciseLogs.map((log) => getValue(log.logs, unit)))
        }
    }, [unit, fullExerciseLogs])

    useEffect(() => {
        const fetchBookmarks = async () => {
            try {
                const response = await fetch(`${rootURL}/paola/api/bookmark/byUser`)
                if (!response.ok) return
                const data = await response.json()
                setBookmarkedIds(new Set(data.bookmarks.map((b: any) => b.exercise_id)))
            } catch (err) {
                console.error('Error loading bookmarks:', err)
            }
        }
        fetchBookmarks()
    }, [])

    const toggleBookmark = async (exerciseId: number, e: React.MouseEvent) => {
        e.stopPropagation()
        try {
            const response = await fetch(`${rootURL}/paola/api/bookmark/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ exercise_id: exerciseId })
            })
            if (!response.ok) return
            const data = await response.json()
            setBookmarkedIds(prev => {
                const next = new Set(prev)
                if (data.bookmarked) next.add(exerciseId)
                else next.delete(exerciseId)
                return next
            })
        } catch (err) {
            console.error('Error toggling bookmark:', err)
        }
    }

    const getMoodColor = (log: Exercise_Log | undefined) => {
        if (!log) return 'mood-neutral'
        try {
            const mood = log.answers.mood;

            if (!mood.color) return 'mood-neutral'
            else return "mood-" + mood.name
        } catch (e) {
            console.log(e)
            console.log('Something was wrong with this log: ' + JSON.stringify(log))
            return 'mood-neutral'
        }

    }



    const max = Math.max(...values)
    const scaleMax = max + 5 - max % 5


    return (
        // Aufgaben Übersicht
        <div className='col-span-2 p-3 border-green-700 border-2 mb-3'>
            <div className='flex justify-between items-center mb-2'>
                <h2 className='text-xl font-bold'>{sheet ? sheet.title : t.sheetOverviewTitle}</h2>
                <select
                    value={selectedSheetId ?? ''}
                    onChange={(e) => setSelectedSheetId(parseInt(e.target.value))}
                    className='border border-gray-300 rounded-md px-6 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer'
                >
                    {sheetIDs.map((id) => (
                        <option key={id} value={id}>{t.sheetOverviewSheetLabel} {id}</option>
                    ))}
                </select>
            </div>
            <div className='flex justify-evenly'>
                {units.map((unitOption, i) =>
                    <button
                        key={unitOption} // <--- HIER key hinzufügen
                        className={'cursor-pointer text-green-700 hover:font-semibold' + (unit === unitOption ? ' font-semibold' : '')}
                        onClick={() => setUnit(unitOption)}
                    >
                        {unitOption}
                    </button>
                )}
            </div>
            {values ?
                <div className={'mt-3'}>
                    {values.map((value, i) => {
                        const progressPercentage = (value / scaleMax) * 100
                        return (
                            <div
                                className={'h-5 bg-stone-400 w-full flex flex-col relative mb-3 mt-8' + (isEditable ? ' cursor-pointer' : '')}
                                key={i}
                                onClick={() => isEditable && router.push(`/self_assessment/sheet/${selectedSheetId}`)}
                                title={isEditable ? t.sheetOverviewEditHint : undefined}
                            >
                                <div className='text-sm text-center absolute h-4 left-1 top-0 m-0 p-0'>
                                    <p className='text-stone-200'>{Math.round(value)}</p>
                                </div>
                                <div>
                                    <div className='text-green absolute bottom-5 left-0 flex items-center gap-1'>
                                        <Bookmark
                                            size={16}
                                            className='cursor-pointer flex-shrink-0'
                                            fill={bookmarkedIds.has(fullExerciseLogs[i].exercise.id) ? 'currentColor' : 'none'}
                                            onClick={(e) => toggleBookmark(fullExerciseLogs[i].exercise.id, e)}
                                            title={bookmarkedIds.has(fullExerciseLogs[i].exercise.id) ? t.bookmarkRemove : t.bookmarkAdd}
                                        />
                                        {fullExerciseLogs[i].exercise.title}
                                    </div>
                                </div>
                                <div
                                    className={'h-5 mt-auto ' + getMoodColor(fullExerciseLogs[i].log)}
                                    style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                                ></div>

                            </div>
                        )
                    }
                    )}

                </div>
                :
                <div className='flex justify-around mt-3'>
                    <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
                    <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
                    <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
                    <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
                    <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
                </div>
            }
            <div className='text-center'>{unit} {t.sheetOverviewPerActivity}</div>
            <div className="flex flex-row flex-wrap justify-around">{moods.map(mood =>
                <div
                    key={mood.short} // <--- HIER key hinzufügen
                    className={"mood-" + mood.name + " text-white rounded-full px-2 text-sm"}
                >
                    {mood.short}
                </div>
            )}
            </div>
        </div>
    )
}

export default SheetOverview
