import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { hashPassword } from '../../../utils/passwords';
import { createSessionToken, buildSessionCookie } from '../../../utils/session';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code, username, password } = req.body ?? {};
  if (!code || !username || !password) {
    return res.status(400).json({ error: 'Code, Benutzername und Passwort sind erforderlich' });
  }
  if (typeof username !== 'string' || username.length < 3 || username.length > 64) {
    return res.status(400).json({ error: 'Benutzername muss zwischen 3 und 64 Zeichen lang sein' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Passwort muss mindestens 6 Zeichen lang sein' });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const rows: any = await conn.query(
      'SELECT id, code_used FROM `user` WHERE activation_code = ? FOR UPDATE',
      [code],
    );
    if (!rows || rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Code nicht gefunden' });
    }
    if (rows[0].code_used) {
      await conn.rollback();
      return res.status(409).json({ error: 'Code wurde bereits verwendet' });
    }

    const taken: any = await conn.query(
      'SELECT id FROM `user` WHERE username = ?',
      [username],
    );
    if (taken && taken.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: 'Benutzername ist bereits vergeben' });
    }

    const password_hash = await hashPassword(password);
    await conn.query(
      'UPDATE `user` SET username = ?, password_hash = ?, code_used = 1 WHERE id = ?',
      [username, password_hash, rows[0].id],
    );

    await conn.commit();

    // Direkt einloggen: Session-Cookie setzen.
    const userId = Number(rows[0].id);
    const token = await createSessionToken(userId);
    res.setHeader('Set-Cookie', buildSessionCookie(token));
    return res.status(200).json({ success: true, userId });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }
    console.error('register error:', err);
    return res.status(500).json({ error: 'Serverfehler' });
  } finally {
    if (conn) conn.release();
  }
}
