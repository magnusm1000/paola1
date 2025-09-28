// pages/api/survey/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const pool = getPool();
  let conn;

  try {
    conn = await pool.getConnection();

    // Hole Umfrage
    const [rows] = await conn.query(
      'SELECT id, survey_name, description FROM survey WHERE id = ? LIMIT 1',
      [id]
    );

    const surveys = Array.isArray(rows) ? rows : [];
    if (surveys.length === 0) {
      return res.status(404).json({ error: 'Umfrage nicht gefunden' });
    }

    const survey = surveys[0];

    if (!survey || !survey.survey_name) {
      return res.status(404).json({ error: 'Ungültige Umfrage' });
    }

    // Hole Fragen über survey_name
    const [questionRows] = await conn.query(
      'SELECT question_json FROM survey_questions WHERE survey_id = ?',
      [survey.id]
    );
    
    const questions = Array.isArray(questionRows)
      ? questionRows.map((row: any) => row.question_json)
      : [];

    res.status(200).json({
      ...survey,
      questions,
    });
  } catch (error) {
    console.error('Fehler in survey/[id].ts:', error);
    return res.status(500).json({ error: 'Serverfehler' });
  } finally {
    if (conn) conn.release();
  }
}
