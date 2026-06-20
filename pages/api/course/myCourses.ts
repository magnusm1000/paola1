import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getSessionUserId } from "../../../utils/session";
import { getAuthenticatedUser } from "../../../utils/auth";

// Liefert alle Kurse, in denen der aktuelle Nutzer Mitglied ist inklusive Rolle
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
    const courses = await conn.query(
      `SELECT c.id, c.owner_id, c.title, c.description, cm.role, cm.created_at AS joined_at
       FROM course_membership cm
       JOIN course c ON c.id = cm.course_id
       WHERE cm.user_id = ?
       ORDER BY cm.created_at ASC`,
      [userId]
    );

    const byRole = {
      student: courses.filter((c: any) => c.role === "student"),
      tutor: courses.filter((c: any) => c.role === "tutor"),
      prof: courses.filter((c: any) => c.role === "prof"),
      forsch: courses.filter((c: any) => c.role === "forsch"),
    };
    return res.status(200).json({ courses, byRole });
  } catch (err) {
    console.error("course/myCourses error:", err);
    return res.status(500).json({ courses: false, error: "Serverfehler" });
  } finally {
    if (conn) conn.release();
  }
}
