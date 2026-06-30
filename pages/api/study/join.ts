import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getSessionUserId } from "../../../utils/session";
import { getAuthenticatedUser } from "../../../utils/auth";
import { dropDemoMembership } from "../../../utils/constants";

// Tritt einer Studie über einen Aktivierungscode bei (eingeloggter Nutzer).
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { code } = req.body ?? {};
  if (!code || typeof code !== "string") {
    return res.status(400).json({ error: "Studiencode fehlt" });
  }

  // Nutzer ermitteln, zuerst aus der App-Session, sonst über SSO/Dev-Fallback.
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
      "SELECT id, study_id, role, is_active, max_uses, uses_count, expires_at FROM `study_activation_code` WHERE code = ? FOR UPDATE",
      [code]
    );
    if (!rows || rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Studiencode nicht gefunden" });
    }
    const s = rows[0];
    if (!s.is_active) {
      await conn.rollback();
      return res.status(409).json({ error: "Studiencode ist nicht mehr aktiv" });
    }
    if (s.expires_at && new Date(s.expires_at).getTime() < Date.now()) {
      await conn.rollback();
      return res.status(409).json({ error: "Studiencode ist abgelaufen" });
    }

    const studyId = Number(s.study_id);
    const role = s.role as string;
    const existing: any = await conn.query(
      "SELECT id, role FROM `study_membership` WHERE user_id = ? AND study_id = ?",
      [userId, studyId]
    );
    if (existing && existing.length > 0) {
      // Rollenwechsel innerhalb derselben Studie über einen anderen Code
      if (existing[0].role === role) {
        await conn.rollback();
        return res.status(200).json({ success: true, alreadyMember: true, studyId, role });
      }
      await conn.query("UPDATE `study_membership` SET role = ? WHERE id = ?", [role, existing[0].id]);
      await conn.commit();
      return res.status(200).json({ success: true, alreadyMember: true, roleUpdated: true, studyId, role });
    }

    if (s.max_uses != null && s.uses_count >= s.max_uses) {
      await conn.rollback();
      return res.status(409).json({ error: "Studiencode hat das Nutzungslimit erreicht" });
    }

    await conn.query("INSERT INTO `study_membership` (user_id, study_id, role) VALUES (?, ?, ?)", [
      userId,
      studyId,
      role,
    ]);
    await conn.query("UPDATE `study_activation_code` SET uses_count = uses_count + 1 WHERE id = ?", [s.id]);
    // Demo-Vorschau entfernen, sobald der Nutzer einer echten Studie beitritt
    await dropDemoMembership(conn, userId);

    await conn.commit();
    return res.status(200).json({ success: true, alreadyMember: false, studyId, role });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }
    console.error("study/join error:", err);
    return res.status(500).json({ error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
