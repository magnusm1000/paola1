import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { hashPassword } from "../../../utils/passwords";
import { createSessionToken, buildSessionCookie } from "../../../utils/session";
import { roleToIsTutor } from "../../../utils/courseRoles";
import { CourseRole } from "../../../types/db";
import { DEMO_COURSE_ID } from "../../../utils/constants";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Code ist optional und sonst wird demo kurs gezeigt
  const { code, username, password } = req.body ?? {};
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

    // username kollision zuerst prüfen für beide Code-Typen
    const taken: any = await conn.query("SELECT id FROM `user` WHERE username = ?", [username]);
    if (taken && taken.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: "Benutzername ist bereits vergeben" });
    }

    const password_hash = await hashPassword(password);

    // Kein Code: neuen Nutzer anlegen und dem Demo-Kurs zuordnen
    if (!code) {
      const ins: any = await conn.query(
        "INSERT INTO `user` (nickname, username, password_hash, is_tutor, code_used) VALUES (?, ?, ?, 1, 0)",
        [username, username, password_hash]
      );
      const userId = Number(ins.insertId);
      await conn.query("INSERT INTO `preferences` (user_id) VALUES (?)", [userId]);
      await conn.query("INSERT INTO `course_membership` (user_id, course_id, role) VALUES (?, ?, 'student')", [
        userId,
        DEMO_COURSE_ID,
      ]);

      await conn.commit();
      const token = await createSessionToken(userId);
      res.setHeader("Set-Cookie", buildSessionCookie(token));
      return res.status(200).json({ success: true, userId, demo: true });
    }

    // persönlicher Aktivierungscode: vorab angelegte user-Zeile beanspruchen
    const userRows: any = await conn.query("SELECT id, code_used FROM `user` WHERE activation_code = ? FOR UPDATE", [
      code,
    ]);
    if (userRows && userRows.length > 0) {
      if (userRows[0].code_used) {
        await conn.rollback();
        return res.status(409).json({ error: "Code wurde bereits verwendet" });
      }
      const userId = Number(userRows[0].id);
      await conn.query("UPDATE `user` SET username = ?, password_hash = ?, code_used = 1 WHERE id = ?", [
        username,
        password_hash,
        userId,
      ]);
      // sicherstellen, dass eine preferences-Zeile existiert
      await conn.query("INSERT IGNORE INTO `preferences` (user_id) VALUES (?)", [userId]);

      await conn.commit();
      const token = await createSessionToken(userId);
      res.setHeader("Set-Cookie", buildSessionCookie(token));
      return res.status(200).json({ success: true, userId });
    }

    // Kurs-Aktivierungscode, neuen Nutzer anlegen und in den Kurs eintragen
    const courseRows: any = await conn.query(
      "SELECT id, course_id, role, is_active, max_uses, uses_count, expires_at FROM `course_activation_code` WHERE code = ? FOR UPDATE",
      [code]
    );
    if (courseRows && courseRows.length > 0) {
      const c = courseRows[0];
      if (!c.is_active) {
        await conn.rollback();
        return res.status(409).json({ error: "Kurscode ist nicht mehr aktiv" });
      }
      if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
        await conn.rollback();
        return res.status(409).json({ error: "Kurscode ist abgelaufen" });
      }
      if (c.max_uses != null && c.uses_count >= c.max_uses) {
        await conn.rollback();
        return res.status(409).json({ error: "Kurscode hat das Nutzungslimit erreicht" });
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

    // Studien-Aktivierungscode: neuen Nutzer anlegen und in die Studie eintragen
    const studyRows: any = await conn.query(
      "SELECT id, study_id, role, is_active, max_uses, uses_count, expires_at FROM `study_activation_code` WHERE code = ? FOR UPDATE",
      [code]
    );
    if (studyRows && studyRows.length > 0) {
      const s = studyRows[0];
      if (!s.is_active) {
        await conn.rollback();
        return res.status(409).json({ error: "Studiencode ist nicht mehr aktiv" });
      }
      if (s.expires_at && new Date(s.expires_at).getTime() < Date.now()) {
        await conn.rollback();
        return res.status(409).json({ error: "Studiencode ist abgelaufen" });
      }
      if (s.max_uses != null && s.uses_count >= s.max_uses) {
        await conn.rollback();
        return res.status(409).json({ error: "Studiencode hat das Nutzungslimit erreicht" });
      }

      const role = s.role as string;
      const ins: any = await conn.query(
        "INSERT INTO `user` (nickname, username, password_hash, is_tutor, code_used) VALUES (?, ?, ?, 1, 1)",
        [username, username, password_hash]
      );
      const userId = Number(ins.insertId);
      await conn.query("INSERT INTO `preferences` (user_id) VALUES (?)", [userId]);
      await conn.query("INSERT INTO `study_membership` (user_id, study_id, role) VALUES (?, ?, ?)", [
        userId,
        Number(s.study_id),
        role,
      ]);
      await conn.query("UPDATE `study_activation_code` SET uses_count = uses_count + 1 WHERE id = ?", [s.id]);

      await conn.commit();
      const token = await createSessionToken(userId);
      res.setHeader("Set-Cookie", buildSessionCookie(token));
      return res.status(200).json({ success: true, userId, studyId: Number(s.study_id), role });
    }

    await conn.rollback();
    return res.status(404).json({ error: "Code nicht gefunden" });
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
