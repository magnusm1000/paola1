import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { getAuthenticatedUser } from "../../../utils/auth";    
import { getSurveys} from '../helpers/getSurvey'; // Wird im Speichervorgang nicht benötigt, aber beibehalten

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    // CORS-Header
    res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de'); 
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); // Erlaubt POST und OPTIONS
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); 
    
    // Prüfen auf OPTIONS für Preflight-Request
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    // 1. Erforderliche Daten aus dem Body extrahieren
    const { survey_id, answers, code } = req.body;

    // Grundlegende Validierung
    if (!survey_id || !answers) {
        return res.status(400).json({ message: 'Missing survey_id or answers data.' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();
        const user = await getAuthenticatedUser(req); 
        
        if (!user) {
            return res.status(403).json({ message: 'User not authenticated' });
        }

        // 2. Dynamische SQL-Erstellung
        
        // Basisspalten und Parameter
        const baseColumns = ['user_id', 'survey_id', 'results_json'];
        const basePlaceholders = ['?', '?', '?'];
        const baseParams = [
            user.id, 
            survey_id, 
            JSON.stringify(answers)
        ];

        // 3. Optional den 'code' hinzufügen
        if (code && typeof code === 'string' && code.length > 0) {
            baseColumns.push('code');
            basePlaceholders.push('?');
            baseParams.push(code);
        }

        // Finales Query-Statement zusammenbauen
        const sqlQuery = `
            INSERT INTO survey_results (${baseColumns.join(', ')}) 
            VALUES (${basePlaceholders.join(', ')})
        `;

        // 4. SQL-Abfrage ausführen
        await conn.execute(sqlQuery, baseParams);

        res.status(200).json({ message: 'Erfolgreich gespeichert' });

    } catch (error) {
        console.error("Fehler beim Speichern der Umfrageergebnisse:", error);
        const errorMessage = (error instanceof Error) ? error.message : String(error);
        res.status(500).json({ message: 'Fehler beim Speichern der Umfrageergebnisse.', error: errorMessage });
    } finally {
        if (conn) conn.release();
    }
}