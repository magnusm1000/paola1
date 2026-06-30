import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { code } = req.body ?? {};
  if (!code || typeof code !== "string") {
    return res.status(400).json({ valid: false, error: "Code fehlt" });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();

    // persönlicher Aktivierungscode pro Nutzer
    const userRows: any = await conn.query("SELECT id, code_used FROM `user` WHERE activation_code = ?", [code]);
    if (userRows && userRows.length > 0) {
      if (userRows[0].code_used) {
        return res.status(409).json({ valid: false, message: "Code wurde bereits verwendet" });
      }
      return res.status(200).json({ valid: true, type: "user", userId: Number(userRows[0].id) });
    }

    // Kurs Aktivierungscode,
    // wiederverwendbar, legt bei Registrierung neuen Nutzer an
    const courseRows: any = await conn.query(
      "SELECT id, course_id, is_active, max_uses, uses_count, expires_at FROM `course_activation_code` WHERE code = ?",
      [code]
    );
    if (courseRows && courseRows.length > 0) {
      const c = courseRows[0];
      if (!c.is_active) {
        return res.status(409).json({ valid: false, message: "Kurscode ist nicht mehr aktiv" });
      }
      if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
        return res.status(409).json({ valid: false, message: "Kurscode ist abgelaufen" });
      }
      if (c.max_uses != null && c.uses_count >= c.max_uses) {
        return res.status(409).json({ valid: false, message: "Kurscode hat das Nutzungslimit erreicht" });
      }
      return res.status(200).json({ valid: true, type: "course", courseId: Number(c.course_id) });
    }

    // Studien-Aktivierungscode (analog zum Kurscode)
    const studyRows: any = await conn.query(
      "SELECT id, study_id, is_active, max_uses, uses_count, expires_at FROM `study_activation_code` WHERE code = ?",
      [code]
    );
    if (studyRows && studyRows.length > 0) {
      const s = studyRows[0];
      if (!s.is_active) {
        return res.status(409).json({ valid: false, message: "Studiencode ist nicht mehr aktiv" });
      }
      if (s.expires_at && new Date(s.expires_at).getTime() < Date.now()) {
        return res.status(409).json({ valid: false, message: "Studiencode ist abgelaufen" });
      }
      if (s.max_uses != null && s.uses_count >= s.max_uses) {
        return res.status(409).json({ valid: false, message: "Studiencode hat das Nutzungslimit erreicht" });
      }
      return res.status(200).json({ valid: true, type: "study", studyId: Number(s.study_id) });
    }

    return res.status(404).json({ valid: false, message: "Code nicht gefunden" });
  } catch (err) {
    console.error("validate_code error:", err);
    return res.status(500).json({ valid: false, error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
