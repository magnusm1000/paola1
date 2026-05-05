import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code } = req.body ?? {};
  if (!code || typeof code !== 'string') {
    return res.status(400).json({ valid: false, error: 'Code fehlt' });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows: any = await conn.query(
      'SELECT id, code_used FROM `user` WHERE activation_code = ?',
      [code],
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ valid: false, message: 'Code nicht gefunden' });
    }
    if (rows[0].code_used) {
      return res.status(409).json({ valid: false, message: 'Code wurde bereits verwendet' });
    }

    return res.status(200).json({ valid: true, userId: Number(rows[0].id) });
  } catch (err) {
    console.error('validate_code error:', err);
    return res.status(500).json({ valid: false, error: 'Serverfehler' });
  } finally {
    if (conn) conn.release();
  }
}
