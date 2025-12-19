// pages/api/surveys/last-active-survey.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { getAuthenticatedUser } from '../../../utils/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const user = await getAuthenticatedUser(req);
    
    // Berechtigungsprüfung
    if (!user || !user.is_tutor) {
        return res.status(403).json({ error: 'Zugriff verweigert.' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();

        // Wir suchen in survey_results nach dem neuesten Eintrag, 
        // der über einen Code dieses Tutors (c.user_id) erstellt wurde.
        const [rows]: any = await conn.execute(
            `SELECT 
                r.survey_id, 
                r.submitted_at,
                s.survey_name
             FROM survey_results r
             INNER JOIN survey_codes c ON r.survey_code = c.code
             INNER JOIN survey s ON r.survey_id = s.id
             WHERE c.user_id = ? 
             ORDER BY r.submitted_at DESC 
             LIMIT 1`,
            [user.id]
        );

        if (!rows || rows.length === 0) {
            return res.status(404).json({ message: 'Noch keine Ergebnisse für Ihre Umfragen vorhanden.' });
        }
console.log("Letzte aktive Umfrage für Tutor gefunden:", rows.survey_id);
        // Rückgabe der ID der letzten Umfrage mit echten Daten
        return res.status(200).json({ 
            surveyId: rows.survey_id,
            surveyName: rows.survey_name,
            lastResponseAt: rows.submitted_at
            
        });

    } catch (error) {
        console.error("Fehler beim Abrufen der letzten aktiven Umfrage:", error);
        return res.status(500).json({ error: 'Interner Serverfehler' });
    } finally {
        if (conn) conn.release();
    }
}