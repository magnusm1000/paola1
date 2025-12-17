import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { Survey } from '../../../types/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

   if (req.method === 'OPTIONS') {
    // Hier werden nur die CORS-Header gesendet.
    res.status(204).end(); // 204 No Content ist Standard für erfolgreiche Preflight-Antworten
    return;
  }
  if (req.method === 'GET') {
    let conn;
    try {
      const pool = getPool();
      conn = await pool.getConnection();
      const rows: Survey[] = await conn.query("SELECT * FROM survey WHERE active = 1 AND (code IS NULL OR code = 0)");
      //console.log("Inhalte der Surveys", rows)
      res.status(200).json(rows);
    } catch (err) {
      console.error('Error fetching surveys from database:', err);
      res.status(500).json({ error: 'Internal Server Error' });
    } finally {
      if (conn) conn.release();
    }
  } else {
    res.setHeader('Allow', ['GET', 'OPTIONS']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
