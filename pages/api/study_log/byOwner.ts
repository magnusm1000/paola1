import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import getUser from "../helpers/getUser";
import { User } from "../../../types/db";

export default async function getLogsByOwner(req: NextApiRequest, res: NextApiResponse) {
    let conn;
    const pool = getPool()


    let user: User | null = null
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user'])
    }else {
        user = await getUser("armin@lmu.de")
    }

    if (user) {
        try {
            conn = await pool.getConnection()
            const logs = await conn.query("SELECT * FROM study_log WHERE student_id = ?", [user.id])

            // Change the query to sum the duration
          //  const result = await conn.query("SELECT SUM(duration) AS total_duration FROM study_log WHERE student_id = ?", [user.id]);

            // The result will be an array with one object: [{ total_duration: 1234 }]
          //  const totalDuration = result[0].total_duration;
          //  console.log(`Total duration for user ${user.id}: ${totalDuration} seconds`);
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