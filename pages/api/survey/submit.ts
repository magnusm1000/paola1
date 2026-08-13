import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getAuthenticatedUser } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // CORS-Header
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  // 1. Daten extrahieren.
  // WICHTIG: Das Frontend sollte jetzt 'survey_code' mitschicken
  const { survey_id, answers, code } = req.body;
  console.log("Survey Submit Data:", req.body);
  // Grundlegende Validierung
  if (!survey_id || !answers) {
    return res.status(400).json({ message: "Missing survey_id or answers data." });
  }

  let conn;
  try {
    const pool = getPool();
    conn = await pool.getConnection();
    const user = await getAuthenticatedUser(req);

    // Hinweis: Falls die Umfrage anonym ist, könnte user.id auch null sein
    if (!user) {
      return res.status(403).json({ message: "User not authenticated" });
    }

    // survey_name ist in survey_results NOT NULL ohne Default -> aus survey holen
    const surveyRows: any = await conn.execute("SELECT survey_name FROM survey WHERE id = ?", [survey_id]);
    if (!surveyRows || surveyRows.length === 0) {
      return res.status(404).json({ message: "Umfrage nicht gefunden" });
    }
    const surveyName = surveyRows[0].survey_name;

    // 2. Dynamische SQL-Erstellung

    // Basisspalten ( results_json muss ein String sein für LONGTEXT)
    const baseColumns = ["user_id", "survey_id", "survey_name", "results_json"];
    const basePlaceholders = ["?", "?", "?", "?"];
    const baseParams: any[] = [user.id, survey_id, surveyName, JSON.stringify(answers)];

    // 3. Den 'survey_code' hinzufügen (WICHTIG für die Tutor-Zuordnung)
    if (code) {
      baseColumns.push("survey_code");
      basePlaceholders.push("?");
      baseParams.push(code);
    }

    // Finales Query-Statement zusammenbauen
    const sqlQuery = `
            INSERT INTO survey_results (${baseColumns.join(", ")}) 
            VALUES (${basePlaceholders.join(", ")})
        `;

    // 4. SQL-Abfrage ausführen
    await conn.execute(sqlQuery, baseParams);

    res.status(200).json({ message: "Erfolgreich gespeichert" });
  } catch (error) {
    console.error("Fehler beim Speichern der Umfrageergebnisse:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    res.status(500).json({ message: "Fehler beim Speichern.", error: errorMessage });
  } finally {
    if (conn) conn.release();
  }
}
