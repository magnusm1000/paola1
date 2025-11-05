import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary    
import { getSurveys} from '../helpers/getSurvey';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de'); 
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); 
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();
        const user = await getAuthenticatedUser(req); 
        
        const surveys = await getSurveys();
        // Zugriff auf den Namen des ersten Elements:
        // console.log("Umfragename: ", surveys[0].survey_name);
    
        if (!user) {
            return res.status(403).json({ message: 'User not authenticated' });
        }
        // ToDo dynamisch!! Annahme: Die user_id ist verfügbar. Hier wird sie hartcodiert.
       //const userId = 0; 
//console.log("Speicherwert Req-BODY:", req.body);
        // SQL-Abfrage, um das Ergebnis zu speichern
        await conn.execute(
            'INSERT INTO survey_results (survey_name, user_id,survey_id, results_json) VALUES (?, ?, ?,?)',
            [surveys[0].survey_name, user?.id, req.body.survey_id, JSON.stringify(req.body.answers)]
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
