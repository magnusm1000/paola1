// pages/api/tasks/public.ts
// Liefert die öffentlichen offenen Fragen, die der aktuelle Nutzer sehen darf:
// nur Fragen aus Kursen, in denen er Mitglied ist. Fragen ohne Kursbezug werden
// bewusst NICHT ausgeliefert, damit nichts kursübergreifend sichtbar wird.
// Autor:innen bleiben anonym; zurückgegeben wird nur, ob die Frage vom Nutzer
// selbst stammt (is_mine) sowie die Upvotes.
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

  // Optionale Einschränkung auf den aktuell gewählten Kurs
  const courseFilter = req.query.course_id != null ? Number(req.query.course_id) : null;

  let courseIds = await getAccessibleCourseIds(userId);
  if (courseFilter != null && Number.isFinite(courseFilter)) {
    courseIds = courseIds.filter((id) => id === courseFilter);
  }
  if (courseIds.length === 0) {
    return res.status(200).json({ questions: [] });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const placeholders = courseIds.map(() => "?").join(",");
    // share_scope = 'staff': nur Lehrende/Tutor:innen des Kurses sehen die Frage,
    // dazu die Autorin selbst. Für alle anderen bleibt sie unsichtbar.
    const staffCourseIds = (await getStaffCourseIds(userId)).filter((id) => courseIds.includes(id));
    const staffPlaceholders = staffCourseIds.length > 0 ? staffCourseIds.map(() => "?").join(",") : "NULL";
    const rows = await conn.query(
      `SELECT t.id, t.text, t.created_at, t.completed, t.course_id, c.title AS course_title, t.share_scope,
              (t.user_id = ?) AS is_mine,
              (SELECT COUNT(*) FROM task_vote v WHERE v.task_id = t.id) AS vote_count,
              (SELECT COUNT(*) FROM task_vote v WHERE v.task_id = t.id AND v.user_id = ?) AS has_voted
         FROM tasks t
         JOIN course c ON c.id = t.course_id
        WHERE t.is_public = 1 AND t.is_deleted = 0 AND t.course_id IN (${placeholders})
          AND (t.share_scope = 'course' OR t.user_id = ? OR t.course_id IN (${staffPlaceholders}))
        ORDER BY vote_count DESC, t.created_at DESC
        LIMIT 100`,
      [userId, userId, ...courseIds, userId, ...staffCourseIds]
    );

    const questions = (Array.isArray(rows) ? rows : []).map((r: any) => ({
      id: Number(r.id),
      text: r.text,
      created_at: r.created_at,
      completed: Number(r.completed) === 1,
      course_id: r.course_id != null ? Number(r.course_id) : null,
      course_title: r.course_title ?? null,
      is_mine: Number(r.is_mine) === 1,
      share_scope: r.share_scope === "staff" ? "staff" : "course",
      vote_count: Number(r.vote_count ?? 0),
      has_voted: Number(r.has_voted ?? 0) > 0,
    }));

    return res.status(200).json({ questions });
  } catch (err) {
    console.error("Error in tasks/public api ", err);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
