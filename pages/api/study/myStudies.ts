import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getSessionUserId } from "../../../utils/session";
import { getAuthenticatedUser } from "../../../utils/auth";

// Liefert alle Studien, in denen der aktuelle Nutzer Mitglied ist, inklusive Rolle.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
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
    const studies = await conn.query(
      `SELECT s.id, s.owner_id, s.title, s.description, sm.role, sm.joined_at
       FROM study_membership sm
       JOIN study s ON s.id = sm.study_id
       WHERE sm.user_id = ?
       ORDER BY sm.joined_at ASC`,
      [userId]
    );
    return res.status(200).json({ studies });
  } catch (err) {
    console.error("study/myStudies error:", err);
    return res.status(500).json({ studies: false, error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
