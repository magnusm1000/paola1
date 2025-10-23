
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../Docker_alt/db';
import { getAuthenticatedUser } from '../../../utils/auth';


export default async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    return res.status(405).end(); // Method Not Allowed
  }

  const user = await getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { tracking_code, umfrage_id, aktion } = req.body;

  if (!tracking_code || !umfrage_id || !aktion) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const pool = getPool();
  const conn = await pool.getConnection();

  try {
    const query = `
      INSERT INTO survey_tracking (tracking_code, user_id, survey_id, aktion, zeitstempel)
      VALUES (?, ?, ?, ?, NOW())
    `;
    await conn.query(query, [tracking_code, user.id, umfrage_id, aktion]);
    res.status(201).json({ message: 'Tracking data saved' });
  } catch (err) {
    console.error('Error saving tracking data:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  } finally {
    if (conn) conn.release();
  }
};
