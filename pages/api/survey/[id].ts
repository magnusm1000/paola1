import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const pool = getPool();
  let conn;

  try {
    conn = await pool.getConnection();

    const [rows] = await conn.query(
      "SELECT id, survey_name, description FROM survey_question WHERE id = ? LIMIT 1",
      [id]
    );

    const surveys = rows as any[];

    if (surveys.length === 0) {
      return res.status(404).json({ error: 'Umfrage nicht gefunden' });
    }

    return res.status(200).json(surveys[0]);
  } catch (error) {
    console.error('Fehler in survey/[id].ts:', error);
    return res.status(500).json({ error: 'Serverfehler' });
  } finally {
    if (conn) conn.release();
  }
}
