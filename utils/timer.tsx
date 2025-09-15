import axios from "axios"
import React, { Dispatch, SetStateAction, useEffect, useState } from "react"
import { Check, CheckCircle, CheckSquare, HelpCircle, Pause, Play, StopCircle, X } from "react-feather"
import { Exercise, Exercise_Log } from "../types/db"
import { FullExerciseLog } from "../types/logs"

interface TimerProps {
    takingTime: FullExerciseLog | undefined
    setTakingTime: Dispatch<SetStateAction<FullExerciseLog | undefined>>
    sheet_id: number
    setQuestioning: Dispatch<SetStateAction<number>>
    selectedLog: FullExerciseLog | undefined
    setLastUpdated: React.Dispatch<React.SetStateAction<Date>>; // <-- Add this line
    totalDuration: number;
}

const dummyLog = (studentID: number, exerciseID: number) => {
    let dummyLog: Exercise_Log = {
        student_id: studentID,
        exercise_id: exerciseID,
        correct: false,
        answers: {
            mood: { name: "sufficient", color: "amber", meaning: "Ausreichend / Großteil geschafft" }
        },
        notes: ""
    }
    return dummyLog
}

const Timer = ({ takingTime, sheet_id, setTakingTime, setQuestioning, selectedLog, setLastUpdated }: TimerProps) => {
    const [startTime, setStartTime] = useState<number | null>(null)
    const [seconds, setSeconds] = useState(0)
    const [minutes, setMinutes] = useState(0)
    const [hours, setHours] = useState(0)
    const [exerciseLog, setExerciseLog] = useState<FullExerciseLog | undefined>(undefined)
    // exerciseLog immer auf selectedLog setzen, wenn selectedLog sich ändert
    useEffect(() => {
        setExerciseLog(selectedLog);
    }, [selectedLog]);
    const [denied, setDenied] = useState<boolean>(false)
    const [previousDuration, setPreviousDuration] = useState<number>(0)

    const [hint, setHint] = useState<boolean>(false)


    const getTime = (start: number | null) => {
        const base = start ?? Date.now();
        const time = Date.now() - base;
        setHours(Math.floor(time / (1000 * 60 * 60)))
        setMinutes(Math.floor((time / (1000 * 60)) % 60))
        setSeconds(Math.floor((time / 1000) % 60))
    }

    const logTime = async (exercise_id: number) => {
    const end = Date.now()
    const base = startTime ?? end;
    const time = end - base;
    const duration = Math.floor(time / 1000)


        const data = {
            exercise_id: exercise_id,
            sheet_id: sheet_id,
            start: startTime,
            end: end,
            duration: duration
        }

        try {
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_ROOT_URL}/api/study_log/create`,
                data
            )

        } catch (err) {
            if (err instanceof Error) {
                console.error(err.name, err.message)
            } else {
                console.error('unexpected error', err)
            }

        }
    }

    useEffect(() => {
        let interval: NodeJS.Timeout | undefined;
        if (takingTime) {
            if (startTime === null) {
                const now = Date.now();
                setStartTime(now);
                interval = setInterval(() => getTime(now), 1000);
            } else {
                interval = setInterval(() => getTime(startTime), 1000);
            }
            setExerciseLog(takingTime);
            if (takingTime.logs.length > 0) {
                const allDurations = takingTime.logs.map((log) => log.duration);
                let allSeconds = allDurations.reduce((allSeconds, moreSeconds) => allSeconds + moreSeconds);
                setPreviousDuration(allSeconds);
            }
        } else {
            if (exerciseLog && startTime !== null) logTime(exerciseLog.exercise.id);
            setStartTime(null);
        }
        return () => interval && clearInterval(interval);
    }, [takingTime]);
    //ToDo: only show three dots and the final time after stopping the timer. Workaround for the bug and maybe less distracting.
    return (
        <div className="col-span-2 text-center border-stone-600 border-2 rounded-full p-3 gap-3">
            <div className="font-mono text-xl">
                {hours > 0 && hours + ":"}{minutes >= 10 ? minutes : "0" + minutes}:{seconds >= 10 ? seconds : "0" + seconds}
            </div>
            <div>{(selectedLog ? selectedLog.exercise.title : 
           // exerciseLog ? exerciseLog.exercise.title : 
            "Starte eine Aufgabe!")}</div>
            <div className="col-span-2 flex max-w-36 m-auto justify-evenly">
                {/* Start/Stop Button */}
                {!takingTime ? (
                    selectedLog ?
                        <Play color="green" size={48} onClick={() => {
                            setTakingTime(selectedLog);
                        }} className="cursor-pointer" />
                        : <Play className="cursor-not-allowed" color="gray" size={48} />
                ) : (
                    <StopCircle color="red" size={48} onClick={() => setTakingTime(undefined)} className="cursor-pointer" />
                )}

                {/* Abschluss-Button */}
                {takingTime && (
                    <CheckCircle color="green" size={48} className="ml-4 cursor-pointer" onClick={() => {
                        setTakingTime(undefined);
                        setStartTime(null);
                        setLastUpdated(new Date());
                    }} />
                )}

                {exerciseLog ?
                    exerciseLog.log ?
                        <CheckSquare size={48} />
                        :
                        <Check
                            className="cursor-pointer ml-4"
                            color="green"
                            onClick={() => {
                                setQuestioning(exerciseLog.exercise.id)
                                let changedLog = exerciseLog
                                changedLog.log = dummyLog(exerciseLog.student_id,// exerciseLog.exercise_id)
                                             exerciseLog.exercise.id)
                                setExerciseLog(changedLog)
                                takingTime && setTakingTime(undefined)
                            }}
                        />
                    :
                    <Check color="grey" size={48} className="mcursor-not-allowed ml-4" />} 
                {exerciseLog && (minutes > 0 || previousDuration+seconds > 0 || hours > 0) ?
                    <HelpCircle onClick={() => setHint(true)} color={exerciseLog ? 'green' : 'gray'} size={48} className="cursor-pointer ml-2" /> :
                    <HelpCircle color='gray' onClick={() => setDenied(true)} size={48} className="cursor-pointer ml-2" />
                }
            </div>
            {hint &&
                <div className='fixed top-1/3 left-0 w-full h-3/5 bg-green-700 text-white'>
                    <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
                        <X color="white" size={48} className="absolute top-3 right-3" onClick={() => setHint(false)} />
                        <div className="text-white text-lg whitespace-pre-wrap text-left">{exerciseLog?.exercise.solution}</div>
                    </div>
                </div>}
            {denied &&
                <div className='fixed top-1/3 left-0 w-full h-3/5 bg-stone-500 text-white'>
                    <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
                        <X color="white" size={48} className="absolute top-3 right-3" onClick={() => setDenied(false)} />
                        <div className="text-white text-lg whitespace-pre-wrap text-left">Learn at least one second to unlock a hint/solution.</div>
                    </div>
                </div>}
        </div>
    )
}

export default Timer 


/*
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { FullExerciseLog } from "../types/logs";
import axios from "axios";
import { Play, Square } from "react-feather";

interface TimerProps {
    takingTime: FullExerciseLog | undefined,
    setTakingTime: Dispatch<SetStateAction<FullExerciseLog | undefined>>,
    setQuestioning: Dispatch<SetStateAction<number>>,
    sheet_id: number,
    selectedLog: FullExerciseLog | undefined,
    setLastUpdated: Dispatch<SetStateAction<Date>>,
    totalDuration: number,
    fullExerciseLogs: FullExerciseLog[],
}

const Timer = ({ takingTime, setTakingTime, setQuestioning, sheet_id, selectedLog, setLastUpdated, totalDuration, fullExerciseLogs }: TimerProps) => {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const [duration, setDuration] = useState(0);
    const [showTaskSelection, setShowTaskSelection] = useState(false);

    useEffect(() => {
        let interval: NodeJS.Timeout | undefined;
        if (takingTime) {
            interval = setInterval(() => {
                setDuration(prev => prev + 1)
            }, 1000)
        }
        return () => {
            if (interval) clearInterval(interval)
        }
    }, [takingTime])


    const stopTakingTime = async (log: FullExerciseLog, dur: number) => {
        const data = {
            start: log.logs[0]?.start_time || new Date(), // This needs to be tracked properly
            end: new Date(),
            duration: dur,
            exercise_id: log.exercise_id
        }

        try {
            await axios.post(rootURL + '/api/study_log/update', data);
            setTakingTime(undefined);
            setDuration(0);
            setLastUpdated(new Date());

        } catch (err) {
            console.error('Error saving studyLog: ', err)
        }
    }

    const handleStartClick = (log: FullExerciseLog) => {
        setTakingTime(log);
        setShowTaskSelection(false);
    }

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    }

    const currentDuration = takingTime ? duration : totalDuration;
    const displayTime = formatTime(currentDuration);

    return (
        <div className="col-span-2 p-3 text-white bg-green-500 rounded-md shadow-lg flex justify-between items-center">
            <div>
                <p className="text-lg font-semibold">{takingTime ? `Timing: ${takingTime.exercise.title}` : "Total Time Spent"}</p>
                <p className="text-4xl font-bold">{displayTime}</p>
            </div>
            <div className="relative">
                {!takingTime ? (
                    <button onClick={() => setShowTaskSelection(!showTaskSelection)} className="bg-white text-green-500 p-3 rounded-full shadow-md">
                        <Play size={48} />
                    </button>
                ) : (
                    <button onClick={() => stopTakingTime(takingTime, duration)} className="bg-white text-green-500 p-3 rounded-full shadow-md">
                        <Square size={24} />
                    </button>
                )}
                {showTaskSelection && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl z-10">
                        <p className="p-2 text-sm text-gray-500">Start timer for:</p>
                        {fullExerciseLogs.map(log => (
                            <a
                                key={log.exercise.id}
                                href="#"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleStartClick(log);
                                }}
                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-100"
                            >
                                {log.exercise.title}
                            </a>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Timer;
*/