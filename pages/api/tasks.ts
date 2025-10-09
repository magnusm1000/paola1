// pages/api/tasks.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../utils/db'; // Passt Ihren Pfad an
import { getAuthenticatedUser } from '../../utils/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const user = await getAuthenticatedUser(req);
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
                const [tasks] = await conn.execute(
                    'SELECT id, text, completed, created_at FROM tasks WHERE user_id = ? AND is_deleted = 0 ORDER BY created_at DESC',
                    [userId]
                );
                return res.status(200).json(tasks);

            case 'POST': {
                // Task hinzufügen
                const { text } = req.body;
                if (!text) return res.status(400).json({ message: 'Text fehlt' });

                await conn.execute(
                    'INSERT INTO tasks (user_id, text) VALUES (?, ?)',
                    [userId, text]
                );
                // Holen Sie den neuen Task zurück, um ihn dem Frontend hinzuzufügen
                const [newTask] = await conn.execute(
                    'SELECT id, text, completed, created_at FROM tasks WHERE user_id = ? ORDER BY id DESC LIMIT 1',
                    [userId]
                );
                return res.status(201).json(newTask[0]);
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