// pages/api/milestones.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../utils/db';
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
            case 'GET': {
                // eine vom Nutzer gesetzte position hat Vorrang
                const rows: any = await conn.execute(
                    'SELECT id, title, description, position, created_at FROM milestone WHERE user_id = ? ORDER BY position ASC, created_at ASC, id ASC',
                    [userId]
                );
                return res.status(200).json(rows);
            }

            case 'POST': {
                const { title, description } = req.body;
                // Neue Meilensteine ans Ende der aktuellen Reihenfolge hängen
                const maxRows: any = await conn.execute(
                    'SELECT COALESCE(MAX(position), -1) AS maxPos FROM milestone WHERE user_id = ?',
                    [userId]
                );
                const nextPos = Number(maxRows?.[0]?.maxPos ?? -1) + 1;
                const insertResult: any = await conn.execute(
                    'INSERT INTO milestone (user_id, title, description, position) VALUES (?, ?, ?, ?)',
                    [userId, title ?? '', description ?? '', nextPos]
                );
                const newId = (insertResult as any).insertId;
                if (!newId) {
                    return res.status(500).json({ message: 'Milestone konnte nicht erstellt werden.' });
                }
                const newRows: any = await conn.execute(
                    'SELECT id, title, description, position, created_at FROM milestone WHERE id = ?',
                    [newId]
                );
                if (newRows && Array.isArray(newRows) && newRows.length > 0) {
                    return res.status(201).json(newRows[0]);
                }
                return res.status(500).json({ message: 'Milestone erstellt, aber konnte nicht abgerufen werden.' });
            }

            case 'PATCH': {
                const { id, title, description } = req.body;
                if (typeof id === 'undefined') {
                    return res.status(400).json({ message: 'ID fehlt' });
                }
                await conn.execute(
                    'UPDATE milestone SET title = ?, description = ? WHERE id = ? AND user_id = ?',
                    [title ?? '', description ?? '', id, userId]
                );
                return res.status(200).json({ message: 'Milestone updated' });
            }

            case 'PUT': {
                // Reihenfolge per Drag-and-drop speichern, order ist ids der karten in neuer Reihenfolge.
                const { order } = req.body;
                if (!Array.isArray(order)) {
                    return res.status(400).json({ message: 'order muss ein Array von IDs sein' });
                }
                for (let i = 0; i < order.length; i++) {
                    await conn.execute(
                        'UPDATE milestone SET position = ? WHERE id = ? AND user_id = ?',
                        [i, order[i], userId]
                    );
                }
                return res.status(200).json({ message: 'Milestone order updated' });
            }

            case 'DELETE': {
                const { id } = req.body;
                if (typeof id === 'undefined') {
                    return res.status(400).json({ message: 'ID fehlt' });
                }
                await conn.execute(
                    'DELETE FROM milestone WHERE id = ? AND user_id = ?',
                    [id, userId]
                );
                return res.status(200).json({ message: 'Milestone deleted' });
            }

            default:
                res.setHeader('Allow', ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']);
                return res.status(405).end(`Method ${req.method} Not Allowed`);
        }
    } catch (error) {
        console.error('Milestones API Error:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}
