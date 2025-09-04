import { NextApiRequest, NextApiResponse } from "next"
import { getPool } from "../../../utils/db"
import { User } from "../../../types/db"
import getUser from "../helpers/getUser"

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    const { exercise_id, sheet_id, start, end, duration } = req.body

    if (!exercise_id || !sheet_id || !start || !end) {
        return res.status(400).json({ error: "start, end and exercise_id are required" })
    }

    if (typeof exercise_id !== 'number' || typeof sheet_id !== 'number') { // TODO: also validate date types
        return res.status(400).json({ error: "Invalid data types for exercise_id or sheet_id" })
    }

    if (!duration) {
        //TODO: calculate duration as by substracting start from end
        return res.status(400).json({ error: "duration is required" })
    }

    let user: User | null = null
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user'])
    }else {
        user = await getUser("armin@lmu.de")
    }

    if (user) {
        const pool = getPool()
        let conn

        try {
            conn = await pool.getConnection()

            const result = await conn.query(
                "INSERT INTO study_log (student_id, exercise_id, sheet_id, start, end, duration) VALUES (?, ?, ?, FROM_UNIXTIME(? / 1000), FROM_UNIXTIME(? / 1000), ?)",
                [user.id, exercise_id, sheet_id, start, end, duration]
            )

            if (result.affectedRows === 1) {
                res.status(200).json({
                    message: "Study time logged successfully",
                    sheet_id: result.insertId.toString()
                })
            } else {
                res.status(500).json({ error: "Failed to log study time" })
            }
        } catch (err) {
            console.error('Error inserting into database: ', err)
            res.status(500).json({ error: 'Internal Server Error' })
        } finally {
            if (conn) conn.release()
        }

    } else {
        res.status(403).json({ sheets: false, error: "User authentication failed" })
    }
}
