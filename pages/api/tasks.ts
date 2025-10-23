// pages/api/tasks.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../utils/db'; // Passt Ihren Pfad an
import { getAuthenticatedUser } from '../../utils/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const user = await getAuthenticatedUser(req);
    console.log("User in TASK.ts", user?.sso_id)
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const userId = user.id;
    let conn;

    try {
        const pool = getPool();
        conn = await pool.getConnection();

        switch (req.method) {
            case 'GET':
                // Alle Tasks abrufen (Soft-Deleted ausschließen)
                const tasks = await conn.execute(
                    'SELECT id, text, completed, created_at FROM tasks WHERE user_id = ? AND is_deleted = 0 ORDER BY created_at DESC',
                    [userId]
                );
               // console.log ("Ausgabe der Tasks",tasks)
                return res.status(200).json(tasks);

           case 'POST': {
                // Task hinzufügen
                const { text } = req.body;
                if (!text) return res.status(400).json({ message: 'Text fehlt' });

                // 1. Führe den INSERT aus und erhalte die Ergebnisse
                // Die promise-API gibt [results, fields] zurück.
                // Wir verwenden 'results' und ignorieren 'fields'.
                const insertResult: any = await conn.execute(
    'INSERT INTO tasks (user_id, text) VALUES (?, ?)',
    [userId, text]
);
                
                // Wir nehmen an, dass 'insertResult' das Objekt mit insertId ist.
                // Casten Sie ggf. auf 'any' für Typisierung, aber die Array-Destrukturierung sollte funktionieren.
                const newId = (insertResult as any).insertId;

                if (!newId) {
                    // Falls die Datenbank keine InsertId zurückgibt
                    console.error("Datenbank hat keine InsertId zurückgegeben!");
                    return res.status(500).json({ message: 'Task konnte nicht finalisiert werden.' });
                }

                // 2. Verwenden Sie die Insert-ID, um den vollständigen Task zurückzuholen
                // Hier wird auch ein Array [results, fields] zurückgegeben.
                const newTaskRows = await conn.execute(
                    'SELECT id, text, completed, created_at FROM tasks WHERE id = ?',
                    [newId]
                );
               // console.log("HLALO:",newTaskRows ,Array.isArray(newTaskRows),newTaskRows.length > 0)
                // Stellen Sie sicher, dass ein Ergebnis da ist.
                if (newTaskRows && Array.isArray(newTaskRows) && newTaskRows.length > 0) {
                    return res.status(201).json(newTaskRows[0]);
                } else {
                    return res.status(500).json({ message: 'Task erstellt, aber konnte nicht abgerufen werden.' });
                }
            }

            case 'PATCH': {
                // Task aktualisieren (z.B. completed Status)
                const { id, completed } = req.body;
                if (typeof id === 'undefined' || typeof completed === 'undefined') {
                    return res.status(400).json({ message: 'ID oder Status fehlt' });
                }

                await conn.execute(
                    'UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?',
                    [completed, id, userId]
                );
                return res.status(200).json({ message: 'Task updated' });
            }

            case 'DELETE': {
                // Task Soft-Delete (Markieren als gelöscht)
                const { id } = req.body;
                if (typeof id === 'undefined') {
                    return res.status(400).json({ message: 'ID fehlt' });
                }

                await conn.execute(
                    'UPDATE tasks SET is_deleted = 1, deleted_at = NOW() WHERE id = ? AND user_id = ?',
                    [id, userId]
                );
                return res.status(200).json({ message: 'Task soft-deleted' });
            }

            default:
                res.setHeader('Allow', ['GET', 'POST', 'PATCH', 'DELETE']);
                return res.status(405).end(`Method ${req.method} Not Allowed`);
        }
    } catch (error) {
        console.error('API Error:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}