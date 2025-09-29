// pages/api/validate-code.ts (Next 12/13 pages dir)
import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary


export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const pool = getPool();
  let conn;
  const user = await getAuthenticatedUser(req);
  console.log("Authenticated user:", user);
  console.log("Request method:", req.method);
    if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code } = req.body;

  if (!code || code.length !== 6) {
    return res.status(400).json({ error: 'Ungültiger Code' });
  }

  try {
    // Prüfe in DB, ob der Code existiert
    //const survey = await pool.getConnection();
    conn = await pool.getConnection()
        const [survey] = await conn.query("SELECT survey_name FROM survey WHERE code = ?", [code])


   // if (!survey) {
   //   return res.status(404).json({ valid: false });
    //}

   // rows ist ein Array
    if ((survey as any[]).length === 0) {
      console.log("No survey found for code:", code);
      return res.status(404).json({ valid: false });
    }

    return res.status(200).json({ valid: true, surveyId: (survey as any[])[0].id });
    } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Serverfehler' });
  }
}
