// pages/api/tasks.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../utils/db'; // Passt Ihren Pfad an
import { getAuthenticatedUser } from '../../utils/auth';

// Der API-Handler wird für alle Methoden verwendet.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const user = await getAuthenticatedUser(req);
    console.log("User in TASK.ts", user?.sso_id)
    
    // **Authentifizierung beibehalten**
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
                // DIESE ABFRAGE RUFT ALLE TASKS DES AKTUELLEM BENUTZERS AB
                const tasks = await conn.execute(
                    'SELECT id, text, completed, created_at, is_public FROM tasks WHERE user_id = ? AND is_deleted = 0 ORDER BY created_at DESC',
                    [userId]
                );
                return res.status(200).json(tasks);

            case 'POST': {
                // Task hinzufügen
                const { text, is_public } = req.body; 

                if (!text) return res.status(400).json({ message: 'Text fehlt' });

                const publicStatus = is_public ? 1 : 0; 

                // 1. Führe den INSERT aus
                const insertResult: any = await conn.execute(
                    'INSERT INTO tasks (user_id, text, is_public) VALUES (?, ?, ?)',
                    [userId, text, publicStatus]
                );
                
                const newId = (insertResult as any).insertId;
                // Sicherstellen, dass newId eine Zahl ist!!! Nötig?
              //  if (typeof newId === 'bigint') {
              //      newId = Number(newId);
             //  }
                if (!newId) {
                    console.error("Datenbank hat keine InsertId zurückgegeben!");
                    return res.status(500).json({ message: 'Task konnte nicht finalisiert werden.' });
                }
                console.log("Neuer Task erstellt mit ID:", newId);
                // 2. Ruft den erstellten Task mit allen Feldern (inkl. is_public) zurück
                const newTaskRows: any = await conn.execute(
                    'SELECT id, text, completed, created_at, is_public FROM tasks WHERE id = ?',
                    [newId]
                );
                
                if (newTaskRows && Array.isArray(newTaskRows) && newTaskRows.length > 0) {
                    return res.status(201).json(newTaskRows[0]);
                } else {
                    console.error("Konnte den neu erstellten Task nicht finden:", newId);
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