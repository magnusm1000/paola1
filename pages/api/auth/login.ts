import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { verifyPassword } from '../../../utils/passwords';
import { createSessionToken, buildSessionCookie } from '../../../utils/session';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { username, password } = req.body ?? {};
  if (!username || !password || typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Benutzername und Passwort sind erforderlich' });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows: any = await conn.query(
      'SELECT id, password_hash FROM `user` WHERE username = ?',
      [username],
    );

    if (!rows || rows.length === 0 || !rows[0].password_hash) {
      return res.status(401).json({ error: 'Ungültige Zugangsdaten' });
    }

    const ok = await verifyPassword(password, rows[0].password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Ungültige Zugangsdaten' });
    }

    const userId = Number(rows[0].id);
    const token = await createSessionToken(userId);
    res.setHeader('Set-Cookie', buildSessionCookie(token));
    return res.status(200).json({ success: true, userId });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ error: 'Serverfehler' });
  } finally {
    if (conn) conn.release();
  }
}
