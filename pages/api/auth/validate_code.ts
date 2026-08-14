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

    // Kurs-Aktivierungscode, wiederverwendbar, legt bei Registrierung neuen Nutzer an
    const courseRows: any = await conn.query(
      "SELECT id, course_id, is_active, max_uses, uses_count, expires_at FROM `course_activation_code` WHERE code = ?",
      [code]
    );
    if (courseRows && courseRows.length > 0) {
      const c = courseRows[0];
      if (!c.is_active) {
        return res.status(409).json({ valid: false, message: "This course code is no longer active" });
      }
      if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
        return res.status(409).json({ valid: false, message: "This course code has expired" });
      }
      if (c.max_uses != null && c.uses_count >= c.max_uses) {
        return res.status(409).json({ valid: false, message: "This course code has reached its usage limit" });
      }
      return res.status(200).json({ valid: true, type: "course", courseId: Number(c.course_id) });
    }

    return res.status(404).json({ valid: false, message: "Course code not found" });
  } catch (err) {
    console.error("validate_code error:", err);
    return res.status(500).json({ valid: false, error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
