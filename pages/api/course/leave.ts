import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getSessionUserId } from "../../../utils/session";
import { getAuthenticatedUser } from "../../../utils/auth";

// Trägt den aktuell angemeldeten Nutzer aus einem Kurs aus (löscht seine
// course_membership-Zeile). Studien-Deployment: Teilnehmer können sich selbst
// aus einer Veranstaltung entfernen.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { courseId } = req.body ?? {};
  const id = Number(courseId);
  if (!id || Number.isNaN(id)) {
    return res.status(400).json({ error: "courseId fehlt" });
  }

  // Nutzer ermittelt, zuerst aus der App-Session, sonst über SSO/Dev-Fallback.
  let userId = await getSessionUserId(req);
  if (userId == null) {
    const ssoUser = await getAuthenticatedUser(req);
    userId = ssoUser ? Number(ssoUser.id) : null;
  }
  if (userId == null) {
    return res.status(401).json({ error: "Nicht angemeldet" });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const result: any = await conn.query("DELETE FROM `course_membership` WHERE user_id = ? AND course_id = ?", [
      userId,
      id,
    ]);
    if (!result || result.affectedRows === 0) {
      return res.status(404).json({ error: "Keine Mitgliedschaft in diesem Kurs gefunden" });
    }
    return res.status(200).json({ success: true, courseId: id });
  } catch (err) {
    console.error("course/leave error:", err);
    return res.status(500).json({ error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
