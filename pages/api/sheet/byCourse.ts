import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { Exercise_Sheet } from "../../../types/db";
import { requireUserApi, canAccessCourse } from "../../../utils/courseAccess";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS"); // Erlaubt GET und OPTIONS
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Nur Blätter von Kursen, in denen der Nutzer Mitglied (oder Besitzer) ist
  const userId = await requireUserApi(req, res);
  if (userId == null) return;

  let conn;
  const pool = getPool();
  const { course_id } = req.query;
  const courseId = Number(course_id);
  if (!Number.isFinite(courseId)) {
    return res.status(400).json({ sheets: false, error: "course_id fehlt" });
  }
  if (!(await canAccessCourse(userId, courseId))) {
    return res.status(403).json({ sheets: false, error: "Kein Zugriff auf diesen Kurs" });
  }

  try {
    conn = await pool.getConnection();
    const sheets: Exercise_Sheet[] = await conn.query("SELECT * FROM `exercise_sheet` WHERE course_id = ?", [courseId]);
    res.status(200).json({ sheets: sheets });
  } catch (err) {
    console.log("ERROR: " + err);
    res.status(500).json({ sheets: false, error: err });
  } finally {
    if (conn) conn.release();
  }
}
