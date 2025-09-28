import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { Survey } from '../../../types/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    let conn;
    try {
      const pool = getPool();
      conn = await pool.getConnection();
      const rows: Survey[] = await conn.query("SELECT * FROM survey WHERE active = 1");
      res.status(200).json(rows);
    } catch (err) {
      console.error('Error fetching surveys from database:', err);
      res.status(500).json({ error: 'Internal Server Error' });
    } finally {
      if (conn) conn.release();
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
