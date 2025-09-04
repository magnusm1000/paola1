import axios from "axios"
import React, { Dispatch, SetStateAction, useEffect, useState } from "react"
import { Check, CheckCircle, CheckSquare, HelpCircle, Pause, Play, X } from "react-feather"
import { Exercise, Exercise_Log } from "../types/db"
import { FullExerciseLog } from "../types/logs"

interface TimerProps {
    takingTime: FullExerciseLog | undefined
    setTakingTime: Dispatch<SetStateAction<FullExerciseLog | undefined>>
    sheet_id: number
    setQuestioning: Dispatch<SetStateAction<number>>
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

const Timer = ({ takingTime, sheet_id, setTakingTime, setQuestioning }: TimerProps) => {
    const [startTime, setStartTime] = useState(Date.now())
    const [seconds, setSeconds] = useState(0)
    const [minutes, setMinutes] = useState(0)
    const [hours, setHours] = useState(0)
    const [exerciseLog, setExerciseLog] = useState<FullExerciseLog | undefined>(undefined)
    const [denied, setDenied] = useState<boolean>(false)
    const [previousDuration, setPreviousDuration] = useState<number>(0)

    const [hint, setHint] = useState<boolean>(false)


    const getTime = (start: number) => {
        const time = Date.now() - start
        setHours(Math.floor(time / (1000 * 60 * 60)))
        setMinutes(Math.floor((time / (1000 * 60)) % 60))
        setSeconds(Math.floor((time / 1000) % 60))
    }

    const logTime = async (exercise_id: number) => {
        const end = Date.now()
        const time = end - startTime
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
        if (takingTime) {
            let start = Date.now()
            setStartTime(start)
            var interval = setInterval(() => getTime(start), 1000)
            setExerciseLog(takingTime)
            if(takingTime.logs.length > 0){
                const allDurations = takingTime.logs.map((log) => log.duration)
                let allSeconds = allDurations.reduce((allSeconds, moreSeconds) => allSeconds + moreSeconds)
                setPreviousDuration(allSeconds)
            }
            return () => clearInterval(interval)
        } else {
            if (exerciseLog) logTime(exerciseLog.exercise.id)
        }
    }, [takingTime])
    //ToDo: only show three dots and the final time after stopping the timer. Workaround for the bug and maybe less distracting.
    return (
        <div className="col-span-2 text-center border-stone-600 border-2 rounded-full p-3 gap-3">
            <div className="font-mono text-xl">
                {hours > 0 && hours + ":"}{minutes >= 10 ? minutes : "0" + minutes}:{seconds >= 10 ? seconds : "0" + seconds}
            </div>
            <div>{exerciseLog ? exerciseLog.exercise.title : "Start an exercise!"}</div>
            <div className="col-span-2 flex max-w-36 m-auto justify-evenly">
                {exerciseLog ?
                    <Play color="green" onClick={() => setTakingTime(exerciseLog)} className="cursor-pointer" /> :
                    <Play className="cursor-not-allowed" color="gray" />}
                {takingTime ?
                    <Pause color="green" onClick={() => setTakingTime(undefined)} className="cursor-pointer" /> :
                    <Pause className="cursor-not-allowed" color="grey" />}

                {exerciseLog ?
                    exerciseLog.log ?
                        <CheckSquare />
                        :
                        <Check
                            className="cursor-pointer ml-4"
                            color="green"
                            onClick={() => {
                                setQuestioning(exerciseLog.exercise.id)
                                let changedLog = exerciseLog
                                changedLog.log = dummyLog(exerciseLog.student_id, exerciseLog.exercise_id)
                                setExerciseLog(changedLog)
                                takingTime && setTakingTime(undefined)
                            }}
                        />
                    :
                    <Check color="grey" className="mcursor-not-allowed ml-4" />}
                {exerciseLog && (minutes > 0 || previousDuration+seconds > 60 || hours > 0) ?
                    <HelpCircle onClick={() => setHint(true)} color={exerciseLog ? 'green' : 'gray'} className="cursor-pointer ml-2" /> :
                    <HelpCircle color='gray' onClick={() => setDenied(true)} className="cursor-pointer ml-2" />
                }
            </div>
            {hint &&
                <div className='fixed top-1/3 left-0 w-full h-3/5 bg-green-700 text-white'>
                    <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
                        <X color="white" className="absolute top-3 right-3" onClick={() => setHint(false)} />
                        <div className="text-white text-lg whitespace-pre-wrap text-left">{exerciseLog?.exercise.solution}</div>
                    </div>
                </div>}
            {denied &&
                <div className='fixed top-1/3 left-0 w-full h-3/5 bg-stone-500 text-white'>
                    <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
                        <X color="white" className="absolute top-3 right-3" onClick={() => setDenied(false)} />
                        <div className="text-white text-lg whitespace-pre-wrap text-left">Learn at least one minute to unlock a hint/solution.</div>
                    </div>
                </div>}
        </div>
    )
}

export default Timer