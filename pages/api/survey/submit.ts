import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary    

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();
        const userId = await getAuthenticatedUser(req);   
        // ToDo dynamisch!! Annahme: Die user_id ist verfügbar. Hier wird sie hartcodiert.
       //const userId = 0; 

        // SQL-Abfrage, um das Ergebnis zu speichern
        await conn.execute(
            'INSERT INTO survey_results (survey_name, user_id, results_json) VALUES (?, ?, ?)',
            ['FeedbackzurAnwendung', userId, JSON.stringify(req.body)]
        );

        res.status(200).json({ message: 'Erfolgreich gespeichert' });

    } catch (error) {
        console.error("Fehler beim Speichern der Umfrageergebnisse:", error);
        const errorMessage = (error instanceof Error) ? error.message : String(error);
        res.status(500).json({ message: 'Fehler beim Speichern der Umfrageergebnisse.', error: errorMessage });
    } finally {
        if (conn) conn.release();
    }
}
