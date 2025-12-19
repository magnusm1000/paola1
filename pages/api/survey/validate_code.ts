// pages/api/validate-code.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { getAuthenticatedUser } from "../../../utils/auth"; 

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const pool = getPool();
  let conn;

  // Falls die Umfrage anonym ist, brauchen wir hier evtl. keinen User, 
  // aber wir lassen den Check drin, falls du ihn für Logs brauchst.
  const user = await getAuthenticatedUser(req);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code } = req.body;

  if (!code || code.length !== 6) {
    return res.status(400).json({ error: 'Ungültiger Code' });
  }
  try {
    conn = await pool.getConnection();

    // ANPASSUNG: Wir suchen jetzt in 'survey_codes' statt in 'survey'
    // Wir holen die survey_id (für die Fragen) UND die eigene ID (für das spätere Mapping)
    const rows: any = await conn.query(
      "SELECT id as survey_code, survey_id FROM survey_codes WHERE code = ?", 
      [code]
    );

    // rows ist bei vielen Treibern ein Array der Ergebnisse
    if (!rows || rows.length === 0) {
      console.log("Kein Tutor-Code gefunden:", code);
      return res.status(404).json({ valid: false, message: "Code nicht gefunden" });
    }

    const result = rows[0];

    // Wir geben beide IDs zurück. 
    // survey_id wird gebraucht, um die Fragen zu laden.
    // survey_code wird gebraucht, um beim Speichern den Tutor zu referenzieren.
    return res.status(200).json({ 
      valid: true, 
      surveyId: result.survey_id,
      surveyCodeId: result.survey_code 
    });

  } catch (error) {
    console.error("Fehler bei der Code-Validierung:", error);
    return res.status(500).json({ error: 'Serverfehler' });
  } finally {
    if (conn) conn.release(); // Wichtig: Verbindung immer freigeben
  }
}