// src/pages/api/user/tasks/active.ts
// ToDo: Aktive Tasks als Reminder für den Benutzer abrufen in Umfrage / Offen Themen Seite
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db'; 
import { getAuthenticatedUser } from '../../../utils/auth'; // ANPASSEN: Pfad zu Ihrer Auth-Funktion

// Interface für das DB-Ergebnis
interface TaskRow {
    text: string;
}

/**
 * Ruft die aktiven (nicht gelöschten) Aufgaben für den eingeloggten Benutzer ab.
 * @returns Array<string> der Aufgabentexte.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse<string[] | { message: string }>) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    // 1. Benutzer-Authentifizierung
    const user = await getAuthenticatedUser(req);
    
    // ANPASSEN: Wenn Ihre Auth-Funktion keine user_id zurückgibt, müssen Sie diese hier beschaffen.
    const userId = user?.id; 

    if (!userId) {
        return res.status(401).json({ message: 'Unautorisiert. Benutzer-ID fehlt.' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();

        // 2. Datenbankabfrage
        // WICHTIG: Filtern nach user_id und is_deleted = 0
        const [rows] = await conn.execute<TaskRow[]>(
            `
            SELECT 
                text 
            FROM 
                tasks 
            WHERE 
                user_id = ? 
                AND is_deleted = 0
                AND completed = 0; -- Optional: Nur unvollständige Aufgaben anzeigen
            `,
            [userId]
        );
        
        // 3. Datenformatierung
        // Da SurveyJS ein Array von Strings erwartet, mappen wir das Ergebnis
        const taskTexts = rows.map(row => row.text);

        res.status(200).json(taskTexts);

    } catch (error) {
        console.error("Fehler beim Abrufen der aktiven Aufgaben:", error);
        res.status(500).json({ message: 'Interner Serverfehler.' });
    } finally {
        if (conn) conn.release();
    }
}