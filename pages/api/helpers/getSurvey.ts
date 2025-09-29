// This file is for server-side code only.

import { getPool } from '../../../utils/db'; // Your database connection pool
import { Survey } from '../../../types/db'; // Define a Survey type in your types/db.ts


export async function getSurveys(): Promise<Survey[]> {
  let conn;
  try {
    const pool = getPool();
    conn = await pool.getConnection();
    // Fetch only active surveys with their names and descriptions
    const rows: Survey[] = await conn.query("SELECT * FROM survey ORDER BY created_at DESC LIMIT 1 WHERE active = 1");
    console.log('Fetched surveys from database:', rows);
    return rows;
  } catch (err) {
    console.error('Error fetching surveys from database:', err);
    return []; // Return an empty array on error
  } finally {
    if (conn) conn.release();
  }
}
// liefert alle aktiven Umfragen mit Name und Beschreibung