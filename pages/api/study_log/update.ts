import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import getUser from '../helpers/getUser';

const pool = getPool();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { log_id, duration } = req.body;

    if (typeof log_id !== 'number' || typeof duration !== 'number') {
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
            "UPDATE study_log SET duration = ?, start = NOW(), end = NOW() WHERE id = ? AND student_id = ?",
            [durationInSeconds, log_id, user.id]
        );
        if (result.affectedRows === 1) {
            res.status(200).json({ message: "Study log updated successfully." });
        } else {
            res.status(404).json({ error: "Log not found or not authorized." });
        }
    } catch (err) {
        console.error('Error updating database: ', err);
        res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}
