// pages/api/surveys/last-active-survey.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getAuthenticatedUser } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const user = await getAuthenticatedUser(req);

  // Berechtigungsprüfung
  if (!user || !user.is_tutor) {
    return res.status(403).json({ error: "Zugriff verweigert." });
  }

  let conn;
  try {
    const pool = getPool();
    conn = await pool.getConnection();

    // Global die zuletzt beantwortete Umfrage. Eine Zuordnung Tutor -> Umfrage
    // existiert im Datenmodell nicht (survey_codes hängt nur an survey_id),
    // fuer die Demo reicht die globale Sicht. Zugriff bleibt auf Tutoren begrenzt.
    const rows: any[] = await conn.execute(
      `SELECT
                r.survey_id,
                r.submitted_at,
                s.survey_name
             FROM survey_results r
             INNER JOIN survey s ON r.survey_id = s.id
             ORDER BY r.submitted_at DESC
             LIMIT 1`
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "Noch keine Umfrageergebnisse vorhanden." });
    }
    console.log("Letzte aktive Umfrage gefunden:", rows[0].survey_id);
    // Rückgabe der ID der letzten Umfrage mit echten Daten
    return res.status(200).json({
      surveyId: rows[0].survey_id,
      surveyName: rows[0].survey_name,
      lastResponseAt: rows[0].submitted_at,
    });
  } catch (error) {
    console.error("Fehler beim Abrufen der letzten aktiven Umfrage:", error);
    return res.status(500).json({ error: "Interner Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
