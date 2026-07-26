import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getSessionUserId } from "../../../utils/session";
import { getAuthenticatedUser } from "../../../utils/auth";

// Markiert das Konto des angemeldeten Nutzers mit einem Zeitstempel als
// "Löschung angefragt". Forschende können anhand von user.deletion_requested_at
// die betroffenen Konten ermitteln und die Daten löschen.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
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

  // optionale Begruendung aus dem Dialog
  const body = (req.body ?? {}) as { reasons?: unknown; comment?: unknown };
  const reasons = Array.isArray(body.reasons)
    ? body.reasons.filter((r): r is string => typeof r === "string").join(",")
    : "";
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.query("UPDATE `user` SET deletion_requested_at = NOW() WHERE id = ?", [userId]);
    if (reasons || comment) {
      await conn.query("INSERT INTO `deletion_reason` (user_id, reasons, comment) VALUES (?, ?, ?)", [
        userId,
        reasons.slice(0, 255),
        comment || null,
      ]);
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("user/request_deletion error:", err);
    return res.status(500).json({ error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
