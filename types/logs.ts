import { Exercise, Exercise_Log, Study_Log } from "./db";

interface FullExerciseLog{
    student_id: number,
    exercise_id: number,
    exercise: Exercise,
    log: Exercise_Log | undefined,
    logs: Study_Log[],
}

export type {FullExerciseLog}