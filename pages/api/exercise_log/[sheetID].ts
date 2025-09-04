import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import getUser from "../helpers/getUser";
import { User } from "../../../types/db";

export default async function getLogsBySheet(req: NextApiRequest, res: NextApiResponse) {
    let conn;
    const pool = getPool()
    const { sheetID } = req.query
    const sheet_id = Number(sheetID)


    let user: User | null = null
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user'])
    }else {
        user = await getUser("armin@lmu.de")
    }

    if (user) {
        try {
            conn = await pool.getConnection()
            const logs = await conn.query("SELECT * FROM exercise_log WHERE student_id = ? AND sheet_id = ?", [user.id, sheet_id])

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