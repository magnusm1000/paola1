import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import getUser from '../helpers/getUser';
import createLog from './create'; // Import the create function
import { getAuthenticatedUser } from '../../../utils/auth';  // Adjust the path as necessary
const pool = getPool();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { exercise_id, sheet_id, duration } = req.body;
    if (typeof exercise_id !== 'number' || typeof duration !== 'number') {
        return res.status(400).json({ error: "log_id and duration (in minutes) are required and must be numbers." });
    }

    let user: any = null;

    try {
        user = await getAuthenticatedUser(req);
        // 1. Sicherheit: Prüfen, ob der Benutzer überhaupt authentifiziert wurde.
        if (!user || typeof user.id === 'undefined') {
            console.error("Authentication error: User object is missing or invalid.");
            // Antwortet mit 401 Unauthorized, anstatt einen 500 Server-Fehler zu werfen.
            return res.status(401).json({ error: 'User authentication failed' });
        }

        // 2. Extrahieren der User ID (Hier sollte 0 stehen, wenn der User 'Armin5e' ist)
        // const studentId = user.id;

        //  console.log("User auth ID:", studentId); // Sollte 0 ausgeben für Dev modus

        // 3. Nun können Sie studentId sicher verwenden
        // ... Rest der Logik (z.B. Datenbank-Update mit studentId) ...

    } catch (error) {
        console.error("General error in study_log/update:", error);
        return res.status(500).json({ error: 'Internal server error' });
    }

    const pool = getPool();
    let conn: any;

    try {
        conn = await pool.getConnection();
        // await axios.post('/paola/api/study_log/update', { log_id, duration });
        const durationInSeconds = duration * 60;
        // Aktualisiere Dauer und Endzeitpunkt (optional auch Startzeitpunkt)
        console.log("Update USER:", user.id)
        const result = await conn.query(// nur den neuesten Eintrag nehmen - TODO anpassen für mehrere EInträge
            "UPDATE study_log SET duration = ?, start = NOW(), end = NOW() WHERE exercise_id = ? AND student_id = ? ORDER BY start DESC LIMIT 1", //
            [duration, exercise_id, user.id]
        );

        console.log("Update result: ", duration, user.id,result.affectedRows, result);
        if (result.affectedRows === 1) {// Problem, falls mehrere Einträge - nur letzten nehmen (vgl. oben LIMIT 1)
            res.status(200).json({
                message: "Study log updated successfully. (studylog update.ts)",
                LOG_id: result.insertId.toString()
            });


        } else {
            // Call the create function if no log entry exists
            console.log("Log not found, creating a new entry.");
            // ToDo.. das klappt nicht; hier fehlt die Authentifizierung
            const createReq = {
                ...req,
                body: {
                    exercise_id: exercise_id,
                    sheet_id: sheet_id, // Adjust if sheet_id is required
                    start: Date.now(),
                    end: Date.now(),
                    duration: duration * 60, // Convert to seconds
                    student_id: user.id,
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
