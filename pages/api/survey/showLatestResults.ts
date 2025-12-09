import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { getAuthenticatedUser } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    // CORS-Header, um Frontend-Zugriff zu erlauben
    res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de'); 
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); 
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); 

    // Handle OPTIONS request (Preflight-Check)
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    // Die Route ist primär für GET-Anfragen gedacht
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    let conn;
    try {
        const user = await getAuthenticatedUser(req); 
        
        if (!user || !user.id) {
            // Fehlermeldung, falls der User nicht authentifiziert ist
            return res.status(403).json({ message: 'User not authenticated' });
        }
        
        const { survey_id } = req.query;
        if (!survey_id || Array.isArray(survey_id)) {
            return res.status(400).json({ message: 'Missing or invalid survey_id.' });
        }

        const pool = getPool();
        conn = await pool.getConnection();
        const userId = user.id;
        const surveyId = parseInt(survey_id as string);
        
        // 1. SQL-Abfrage zum Abrufen des letzten Ergebnisses
        // Die Abfrage holt das results_json für den User und die Survey ID, sortiert nach dem neuesten Eintrag.
        const resultJSON = await conn.execute(
            `SELECT results_json, submitted_at 
             FROM survey_results 
             WHERE user_id = ? AND survey_id = ? 
             ORDER BY submitted_at DESC 
             LIMIT 1`,
            [userId, surveyId]
        );
      // console.log("SQL Rows fetched for survey results:", resultJSON);
       // console.log("User ID:", userId, "Survey ID:", surveyId, "Is Array:",Object.keys(resultJSON).length > 0);
        // Kein Array und mindestens ein Eintrag bedeutet, dass wir ein Ergebnis haben
        if (Array.isArray(resultJSON) && Object.keys(resultJSON).length > 0 ){
            // Ergebnis gefunden und als JSON zurückgeben
            const result =(resultJSON[0]);
            //console.log("Survey result found:", result);
            // Wichtig: Wir geben das raw JSON-Feld und das submitted_at zurück,
            // damit das Frontend es parsen und verwenden kann.
            res.status(200).json({ 
                results_json: result.results_json,
               // submitted_at: result.submitted_at 
            });
        } else {
            // Kein Ergebnis für diese Survey/diesen User gefunden
            res.status(404).json({ message: `No survey results found for user ${userId} and survey ${survey_id}.`,
});
        }

    } catch (error) {
        console.error("Fehler beim Abrufen der Umfrageergebnisse:", error);
        const errorMessage = (error instanceof Error) ? error.message : String(error);
        res.status(500).json({ message: 'Fehler beim Abrufen der Umfrageergebnisse.', error: errorMessage });
    } finally {
        if (conn) conn.release();
    }
}