// pages/api/tutor/getTutorTasks.ts

import { NextApiRequest, NextApiResponse } from "next";
import { getAuthenticatedUser } from "../../../utils/auth";
import { getPool } from '../../../utils/db'; // Pfad zu Ihrer DB-Funktion

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
    res.setHeader('Access-Control-Allow-Methods', 'GET');

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // 1. Tutor authentifizieren
        const user = await getAuthenticatedUser(req);
        if (!user || !user.is_tutor) {
            return res.status(403).json({ error: 'Zugriff verweigert. Nur für Tutoren.' });
        }

        // 2. Datenbank-Abfrage
        // Wir suchen: 
        // - Die letzte Umfrage (ORDER BY created_at DESC LIMIT 1)
        // - Alle Nutzer, die darauf geantwortet haben
        // - Deren Fragen, die is_public = 1 sind
        const pool = getPool();
       // conn = await pool.getConnection();
        const rows = await pool.execute(`
            SELECT 
             t.user_id AS user_id,
                t.text,
                t.created_at
            FROM tasks t
           INNER JOIN user u ON t.user_id = u.id
          JOIN survey_results sr ON u.id = sr.user_id
            JOIN survey_codes s ON sr.survey_id = s.survey_id
            WHERE s.id = (
                SELECT id FROM survey_codes 
                WHERE id = ? 
                ORDER BY created_at DESC 
               
            )
           AND t.is_public = 1
            ORDER BY t.created_at DESC
        `, [user.id]);
            console.log("Tutor Tasks abgefragt:", rows);
        return res.status(200).json({ 
            
            survey_tasks: rows 
        });

    } catch (error) {
        console.error('Fehler in getTutorTasks API:', error);
        return res.status(500).json({ error: 'Interner Server-Fehler' });
    }
}