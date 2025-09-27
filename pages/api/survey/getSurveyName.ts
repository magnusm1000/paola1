// src/services/surveyService.ts
// This file is for server-side code only.

import { getPool } from '../../../utils/db'; // Your database connection pool
import { Survey } from '../../../types/db'; // Define a Survey type in your types/db.ts
const pool = getPool();

export async function getSurveys(): Promise<Survey[]> {
  let conn;
  try {
    conn = await pool.getConnection();
    const rows: Survey[] = await conn.query("SELECT survey_name FROM survey WHERE active = 1");
    //console.log('Fetched surveys from database:', rows);
    return rows;
  } catch (err) {
    console.error('Error fetching surveys from database:', err);
    return []; // Return an empty array on error
  } finally {
    if (conn) conn.release();
  }
}
// liefert alle aktiven Umfragen mit Name und Beschreibung