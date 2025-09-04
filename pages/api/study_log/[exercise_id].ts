import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { error } from "console";
import { User } from "../../../types/db";
import getUser from "../helpers/getUser";

export default async function getLogByID(req: NextApiRequest, res: NextApiResponse) {
    let conn;
    const pool = getPool()
    const { exercise_id } = req.query


    let user: User | null = null
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user'])
    }else {
        user = await getUser("armin@lmu.de")
    }

    if (user) {
        try {
            conn = await pool.getConnection()
            const rows = await conn.query("SELECT * FROM study_log WHERE exercise_id = ? AND student_id = ?", [exercise_id, user.id])
            const logs = rows[0] ? rows[0] : false
            if (logs.length < 1) {
                console.error("No logs found for this user.")
                res.status(404).json({ logs: false, error: "No logs found for this user." })
            }
            res.status(200).json({ logs: logs })
        } catch (err) {
            console.log('Error: ' + err)
            res.status(500).json({ logs: false, error: err })
        } finally {
            if (conn) return conn.release()
        }
    } else {
        res.status(403).json({ sheets: false, error: "User authentication failed" })
    }


}