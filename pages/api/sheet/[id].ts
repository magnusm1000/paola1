import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { requireUserApi, canAccessSheet } from "../../../utils/courseAccess";

export default async function getSheetByID(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS"); // Erlaubt GET und OPTIONS
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Blätter sind kursgebunden: nur Mitglieder (bzw. der Kursbesitzer) dürfen sie sehen
  const userId = await requireUserApi(req, res);
  if (userId == null) return;

  const { id } = req.query;
  // Prüfung vor dem Verbindungsaufbau, damit nie zwei Pool-Verbindungen
  // gleichzeitig gehalten werden (der Pool hat nur 5).
  if (!(await canAccessSheet(userId, Number(id)))) {
    return res.status(403).json({ sheet: false, error: "Kein Zugriff auf dieses Blatt" });
  }

  let conn;
  const pool = getPool();

  try {
    conn = await pool.getConnection();
    const rows = await conn.query("SELECT * FROM exercise_sheet WHERE id = ?", [id]);
    const sheet = rows[0] ? rows[0] : false;
    if (!sheet) {
      return res.status(404).json({ sheet: false, error: "Blatt nicht gefunden" });
    }
    res.status(200).json({ sheet: sheet });
  } catch (err) {
    console.log("Error: " + err);
    res.status(500).json({ sheet: false, error: err });
  } finally {
    if (conn) conn.release();
  }
}
