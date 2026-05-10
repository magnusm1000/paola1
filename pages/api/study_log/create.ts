import { NextApiRequest, NextApiResponse } from "next"
import { getPool } from "../../../utils/db"
import { User } from "../../../types/db"
import getUser from "../helpers/getUser"
import{ getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary
import { maybeAutoBookmark } from "../../../utils/autoBookmark";

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    const { exercise_id, sheet_id, start, end, duration, is_pomodoro } = req.body

    if (!exercise_id || !sheet_id || !start || !end) {
        console.log("Missing parameters:", { exercise_id, sheet_id, start, end, duration })
        return res.status(400).json({ error: "start, end and exercise_id are required" })
    }

    if (typeof exercise_id !== 'number' || typeof sheet_id !== 'number') { // TODO: also validate date types
        return res.status(400).json({ error: "Invalid data types for exercise_id or sheet_id" })
    }

    if (!duration) {
        //TODO: calculate duration as by substracting start from end
        // Falls Duratiotn nicht übergeben wurde
        return res.status(400).json({ error: "duration is required" })
    }

    const user = await getAuthenticatedUser(req);
    

    if (user) {
        const pool = getPool()
        let conn

        try {
            conn = await pool.getConnection()
            // ToDo: Prüfen, ob doch Duration in sekunden umgewandelt werden muss
            const result = await conn.query(
                "INSERT INTO study_log (student_id, exercise_id, sheet_id, start, end, duration, is_pomodoro) VALUES (?, ?, ?, FROM_UNIXTIME(? / 1000), FROM_UNIXTIME(? / 1000), ?, ?)",
                [user.id, exercise_id, sheet_id, start, end, duration, is_pomodoro ? 1 : 0]
            )

            if (result.affectedRows === 1) {
                try {
                    await maybeAutoBookmark(conn, user.id, exercise_id)
                } catch (autoErr) {
                    console.error('Error in auto-bookmark check:', autoErr)
                }
                res.status(200).json({
                    message: "Study time logged successfully (Studylog create.ts)",
                    //LOG_id: result.insertId.toString()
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

/* // Alternative Implementation
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { User } from "../../../types/db";
import getUser from "../helpers/getUser";
import { PoolConnection } from "mariadb";
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary    
// createStudyLog oder handler
export default async function createStudyLog(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { exercise_id, duration } = req.body;

    if (typeof exercise_id !== 'number' || typeof duration !== 'number') {
        return res.status(400).json({ error: "exercise_id and duration (in minutes) are required and must be numbers." });
    }

    let user: User | null = null;
    try {
        const remoteUser = req.headers['EPPN'];
      
    const user = await getAuthenticatedUser(req);

    } catch (error) {
        console.error("Authentication error:", error);
        return res.status(500).json({ error: 'User authentication failed' });
    }

    if (!user) {
        return res.status(403).json({ error: "User not found" });
    }

    const pool = getPool();
    let conn: PoolConnection | undefined;

    try {
        conn = await pool.getConnection();
        let durationInSeconds = duration * 60;

        // For manual entries, we can set start_time and end_time to the same value (e.g., NOW())
        // and just record the duration.
        const result = await conn.query(
            "INSERT INTO study_log (student_id, exercise_id, start, end, duration) VALUES (?, ?, NOW(), NOW(), ?)",
            [user.id, exercise_id, durationInSeconds]
        );

        if (result.affectedRows === 1) {
            res.status(201).json({ message: "Study time logged successfully." });
        } else {
            res.status(500).json({ error: "Failed to log study time." });
        }
    } catch (err) {
        console.error('Error inserting into database: ', err);
        res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}
*/
