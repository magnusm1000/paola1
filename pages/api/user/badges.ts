
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../Docker_alt/db';
import { getAuthenticatedUser } from '../../../utils/auth';

export default async (req: NextApiRequest, res: NextApiResponse) => {
      res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method !== 'GET') {
    return res.status(405).end(); // Method Not Allowed
  }

  const user = await getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const pool = getPool();
  const conn = await pool.getConnection();

  try {
    const query = `
      SELECT b.id, b.name, b.description, b.icon, ub.unlocked_at
      FROM user_badges ub
      JOIN badges b ON ub.badge_id = b.id
      WHERE ub.user_id = ?
      ORDER BY ub.unlocked_at DESC
    `;
    const badges = await conn.query(query, [user.id]);
    res.status(200).json(badges);
  } catch (err) {
    console.error('Error fetching user badges:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  } finally {
    if (conn) conn.release();
  }
};
