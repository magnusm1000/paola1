import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import getUser from '../helpers/getUser';
import createLog from './create'; // Import the create function

const pool = getPool();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { log_exercise_id,sheet_id, duration } = req.body;

    if (typeof log_exercise_id !== 'number' || typeof duration !== 'number') {
        return res.status(400).json({ error: "log_id and duration (in minutes) are required and must be numbers." });
    }

    let user: any = null;
    try {
        const remoteUser = req.headers['remote-user'];
        if (remoteUser && typeof remoteUser === 'string') {
            user = await getUser(remoteUser);
        } else {
            user = await getUser("armin@lmu.de"); // Fallback for local development
        }
    } catch (error) {
        console.error("Authentication error:", error);
        return res.status(500).json({ error: 'User authentication failed' });
    }

    if (!user) {
        return res.status(403).json({ error: "User not found" });
    }

    const pool = getPool();
    let conn: any;

    try {
        conn = await pool.getConnection();
        // await axios.post('/api/study_log/update', { log_id, duration });
        const durationInSeconds = duration * 60;
        // Aktualisiere Dauer und Endzeitpunkt (optional auch Startzeitpunkt)
        const result = await conn.query(
            "UPDATE study_log SET duration = ?, start = NOW(), end = NOW() WHERE exercise_id = ? AND student_id = ?",
            [durationInSeconds, log_exercise_id, user.id]
        );
       //  console.log("Update result: ", durationInSeconds, log_id, user.id,req.body);
        if (result.affectedRows === 1) {
            res.status(200).json({ message: "Study log updated successfully." });
        } else {
            // Call the create function if no log entry exists
            console.log("Log not found, creating a new entry.");
            const createReq = {
                ...req,
                body: {
                    exercise_id: log_exercise_id,
                    sheet_id: sheet_id, // Adjust if sheet_id is required
                    start: Date.now(),
                    end: Date.now(),
                    duration: duration * 60 // Convert to seconds
                }
            } as NextApiRequest;
            await createLog(createReq, res);
        }
    } catch (err) {
        console.error('Error updating database: ', err);
        res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}
