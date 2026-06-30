import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getSessionUserId } from "../../../utils/session";
import { getAuthenticatedUser } from "../../../utils/auth";
import { DEMO_COURSE_ID, dropDemoMembership } from "../../../utils/constants";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { code } = req.body ?? {};
  if (!code || typeof code !== "string") {
    return res.status(400).json({ error: "Kurscode fehlt" });
  }

  // Nutzer ermittelt, zuerst aus der App-Session (Username/Passwort-Login),
  // sonst über SSO/Dev-Fallback.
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
    await conn.beginTransaction();

    const rows: any = await conn.query(
      "SELECT id, course_id, role, is_active, max_uses, uses_count, expires_at FROM `course_activation_code` WHERE code = ? FOR UPDATE",
      [code]
    );
    if (!rows || rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Kurscode nicht gefunden" });
    }
    const c = rows[0];
    if (!c.is_active) {
      await conn.rollback();
      return res.status(409).json({ error: "Kurscode ist nicht mehr aktiv" });
    }
    if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
      await conn.rollback();
      return res.status(409).json({ error: "Kurscode ist abgelaufen" });
    }

    const courseId = Number(c.course_id);
    const role = c.role as string;
    const existing: any = await conn.query(
      "SELECT id, role FROM `course_membership` WHERE user_id = ? AND course_id = ?",
      [userId, courseId]
    );
    if (existing && existing.length > 0) {
      // Fall wenn Nutzer Rolle in einem Kurs wechselt, indem aktvierungs code der anderen
      // Rolle verwendet wird
      if (existing[0].role === role) {
        await conn.rollback();
        return res.status(200).json({ success: true, alreadyMember: true, courseId, role });
      }
      await conn.query("UPDATE `course_membership` SET role = ? WHERE id = ?", [role, existing[0].id]);
      await conn.commit();
      return res.status(200).json({ success: true, alreadyMember: true, roleUpdated: true, courseId, role });
    }

    if (c.max_uses != null && c.uses_count >= c.max_uses) {
      await conn.rollback();
      return res.status(409).json({ error: "Kurscode hat das Nutzungslimit erreicht" });
    }

    await conn.query("INSERT INTO `course_membership` (user_id, course_id, role) VALUES (?, ?, ?)", [
      userId,
      courseId,
      role,
    ]);
    await conn.query("UPDATE `course_activation_code` SET uses_count = uses_count + 1 WHERE id = ?", [c.id]);
    // Demo-Vorschau entfernen sobald der Nutzer einem echten Kurs beitritt
    if (courseId !== DEMO_COURSE_ID) {
      await dropDemoMembership(conn, userId);
    }

    await conn.commit();
    return res.status(200).json({ success: true, alreadyMember: false, courseId, role });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }
    console.error("course/join error:", err);
    return res.status(500).json({ error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
