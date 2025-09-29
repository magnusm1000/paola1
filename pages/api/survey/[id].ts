// pages/api/survey/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const pool = getPool();
  let conn;

  // ID validieren und in Number konvertieren
  const surveyId = parseInt(id as string, 10);
  if (isNaN(surveyId)) {
    return res.status(400).json({ error: 'Ungültige Umfrage-ID' });
  }

  try {
    conn = await pool.getConnection();

    // Umfrage abrufen
    const [surveyRows] = await conn.query(
      'SELECT id, survey_name, description FROM survey WHERE id = ? LIMIT 1',
      [surveyId]
    );
    const surveys = Array.isArray(surveyRows) ? surveyRows : [];
    //console.log("Fetched surveys:", surveyRows);
    //if (surveys.length === 0) {
   //   return res.status(404).json({ error: 'Umfrage nicht gefunden' });
   // }
    //const survey = surveys[0];

    // Fragen abrufen
    const [questionRows] = await conn.query(
      'SELECT question_json FROM survey_questions WHERE survey_id = ?',
      [surveyRows.id]
    );
    console.log("Fetched questions:", questionRows);
    const questions = Array.isArray(questionRows)
      ? questionRows.map((row: any) => row.question_json)
      : [];

    return res.status(200).json({
      ...surveyRows,
      questionRows,
    });
    
  } catch (error) {
    console.error('Fehler in /api/survey/[id]:', error);
    return res.status(500).json({ error: 'Serverfehler beim Laden der Umfrage' });
  } finally {
    if (conn) conn.release();
  }
}
