// pages/api/tasks/latestPublic.ts
// Liefert die zuletzt erstellte oeffentliche, noch offene Frage - beschraenkt auf
// die Kurse, in denen der aktuelle Nutzer Mitglied ist (keine kursuebergreifende
// Sichtbarkeit).
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { requireUserApi, getAccessibleCourseIds, getStaffCourseIds } from "../../../utils/courseAccess";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const userId = await requireUserApi(req, res);
  if (userId == null) return;

  // Optionale Einschraenkung auf den aktuell gewaehlten Kurs
  const courseFilter = req.query.course_id != null ? Number(req.query.course_id) : null;
  let courseIds = await getAccessibleCourseIds(userId);
  if (courseFilter != null && Number.isFinite(courseFilter)) {
    courseIds = courseIds.filter((id) => id === courseFilter);
  }
  if (courseIds.length === 0) {
    return res.status(200).json(null);
  }

  const pool = getPool();
  let conn;

  try {
    conn = await pool.getConnection();
    const placeholders = courseIds.map(() => "?").join(",");
    // Fragen mit share_scope = 'staff' gehen nur an Lehrende/Tutor:innen des Kurses
    const staffCourseIds = (await getStaffCourseIds(userId)).filter((id) => courseIds.includes(id));
    const staffPlaceholders = staffCourseIds.length > 0 ? staffCourseIds.map(() => "?").join(",") : "NULL";
    // is_public = oeffentlich, is_deleted/completed = noch verfuegbare/offene Frage
    const rows = await conn.query(
      `SELECT t.id, t.text, t.created_at, t.course_id, c.title AS course_title,
              (SELECT COUNT(*) FROM task_vote v WHERE v.task_id = t.id) AS vote_count
             FROM tasks t
             JOIN course c ON c.id = t.course_id
             WHERE t.is_public = 1 AND t.is_deleted = 0 AND t.completed = 0
               AND t.course_id IN (${placeholders})
               AND (t.share_scope = 'course' OR t.user_id = ? OR t.course_id IN (${staffPlaceholders}))
             ORDER BY t.created_at DESC
             LIMIT 1`,
      [...courseIds, userId, ...staffCourseIds]
    );

    // Bei keiner offenen oeffentlichen Frage: null zurueckgeben (Karte wird dann ausgeblendet)
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(200).json(null);
    }
    const row: any = rows[0];
    return res.status(200).json({
      id: Number(row.id),
      text: row.text,
      created_at: row.created_at,
      course_id: row.course_id != null ? Number(row.course_id) : null,
      course_title: row.course_title ?? null,
      vote_count: Number(row.vote_count ?? 0),
    });
  } catch (err) {
    console.error("Error in tasks/latestPublic api ", err);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
