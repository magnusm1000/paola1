import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { hashPassword } from "../../../utils/passwords";
import { createSessionToken, buildSessionCookie } from "../../../utils/session";
import { roleToIsTutor } from "../../../utils/courseRoles";
import { CourseRole } from "../../../types/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Registrierung erfolgt ausschließlich über einen Kurs-Aktivierungscode.
  const { code, username, password } = req.body ?? {};
  if (!code || typeof code !== "string") {
    return res.status(400).json({ error: "A course code is required" });
  }
  if (!username || !password) {
    return res.status(400).json({ error: "Benutzername und Passwort sind erforderlich" });
  }
  if (typeof username !== "string" || username.length < 3 || username.length > 64) {
    return res.status(400).json({ error: "Benutzername muss zwischen 3 und 64 Zeichen lang sein" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "Passwort muss mindestens 6 Zeichen lang sein" });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // username kollision zuerst prüfen
    const taken: any = await conn.query("SELECT id FROM `user` WHERE username = ?", [username]);
    if (taken && taken.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: "Benutzername ist bereits vergeben" });
    }

    const password_hash = await hashPassword(password);

    // Kurs-Aktivierungscode, neuen Nutzer anlegen und in den Kurs eintragen
    const courseRows: any = await conn.query(
      "SELECT id, course_id, role, is_active, max_uses, uses_count, expires_at FROM `course_activation_code` WHERE code = ? FOR UPDATE",
      [code]
    );
    if (courseRows && courseRows.length > 0) {
      const c = courseRows[0];
      if (!c.is_active) {
        await conn.rollback();
        return res.status(409).json({ error: "This course code is no longer active" });
      }
      if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
        await conn.rollback();
        return res.status(409).json({ error: "This course code has expired" });
      }
      if (c.max_uses != null && c.uses_count >= c.max_uses) {
        await conn.rollback();
        return res.status(409).json({ error: "This course code has reached its usage limit" });
      }

      const role: CourseRole = c.role;
      const ins: any = await conn.query(
        "INSERT INTO `user` (nickname, username, password_hash, is_tutor, code_used) VALUES (?, ?, ?, ?, 1)",
        [username, username, password_hash, roleToIsTutor(role)]
      );
      const userId = Number(ins.insertId);
      await conn.query("INSERT INTO `preferences` (user_id) VALUES (?)", [userId]);
      await conn.query("INSERT INTO `course_membership` (user_id, course_id, role) VALUES (?, ?, ?)", [
        userId,
        Number(c.course_id),
        role,
      ]);
      await conn.query("UPDATE `course_activation_code` SET uses_count = uses_count + 1 WHERE id = ?", [c.id]);

      await conn.commit();
      const token = await createSessionToken(userId);
      res.setHeader("Set-Cookie", buildSessionCookie(token));
      return res.status(200).json({ success: true, userId, courseId: Number(c.course_id), role });
    }

    await conn.rollback();
    return res.status(404).json({ error: "Course code not found" });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }
    console.error("register error:", err);
    return res.status(500).json({ error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
