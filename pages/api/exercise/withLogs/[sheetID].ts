import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../../utils/db";
import { Exercise, Exercise_Log, Study_Log, User } from "../../../../types/db";
import { FullExerciseLog } from "../../../../types/logs";
import getUser from "../../helpers/getUser";
import { PoolConnection } from "mariadb";

const exerciseToFullExerciseLog = async (exercise: Exercise, conn: PoolConnection, user: User) => {
    const sqlResponse: Exercise_Log[] = await conn.query("SELECT * FROM `exercise_log` WHERE student_id = ? AND exercise_id = ?", [user.id, exercise.id])
    const exerciseLog = sqlResponse[0] || undefined
    const logs: Study_Log[] = await conn.query("SELECT * FROM `study_log` WHERE student_id = ? AND exercise_id = ?", [user.id, exercise.id])
    let fullExerciseLog: FullExerciseLog = {
        student_id: user.id,
        exercise_id: exercise.id,
        exercise: exercise,
        log: exerciseLog,
        logs: logs 
    }
    // console.log("Full Exercise Log: ", JSON.stringify(fullExerciseLog))
    return fullExerciseLog
}

export default async function GetExercisesWithLogsBySheet(req: NextApiRequest, res: NextApiResponse) {
    const { sheetID } = req.query

    let user: User | null = null
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user'])
    }else {
        user = await getUser("armin@lmu.de")
    }

    const pool = getPool()
    let conn: PoolConnection = await pool.getConnection()

    try {
        if (user) {
            const exercises: Exercise[] = await conn.query("SELECT * FROM `exercise` WHERE sheet_id = ?", [sheetID])
            const fullExerciseLogs: FullExerciseLog[] = await Promise.all(exercises.map((e) => exerciseToFullExerciseLog(e, conn, user)))
            res.status(200).json({ fullExerciseLogs: fullExerciseLogs })
            console.log(`Fetched ${fullExerciseLogs.length} exercises of sheet ${sheetID} with Logs for user ${user.id}: ${user.nickname}.`)
        } else {
            res.status(403).json({ fullExerciseLogs: false, error: "User authentication failed" })
        }
    } catch (err) {
        console.log('ERROR: ' + err)
        res.status(500).json({ fullExerciseLogs: false, error: err })
    } finally {
        if (conn) conn.release()
    }
}