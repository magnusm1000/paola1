import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { Course, Exercise_Sheet, User } from "../../../types/db";
import getUser from "../helpers/getUser";
import { getAuthenticatedUser } from "../../../utils/auth"; // Adjust the path as necessary
import { requireProfApi } from "../../../utils/teachAuth";
import { devRole } from "../../../utils/devRole";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
  if ((await requireProfApi(req, res)) == null) return;
  const pool = getPool();
  let conn;
  const user = await getAuthenticatedUser(req);

  if (user) {
    try {
      conn = await pool.getConnection();
      // Mit dem Dev-Rollenschalter zählt der Kursbesitz nicht, sonst wäre die
      // Teach-Ansicht für den eingeloggten Test-Account leer.
      const courses: Course[] =
        devRole() === "prof"
          ? await conn.query("SELECT * FROM `course`")
          : await conn.query("SELECT * FROM `course` WHERE owner_id = ?", [user.id]);
      if (courses.length === 0) {
        res.status(404).json({ sheets: false, error: "No courses found." });
        throw new Error("No courses Found!");
      }
      const courseIDs = courses.map((course) => course.id);
      const placeholders = courses.map(() => "?").join(",");
      const sheets: Exercise_Sheet[] = await conn.query(
        `SELECT * FROM \`exercise_sheet\` WHERE course_id IN (${placeholders})`,
        courseIDs
      );
      res.status(200).json({ sheets: sheets, courses: courses });
    } catch (err) {
      console.log("ERROR: " + err);
      res.status(500).json({ sheets: false, error: err });
    } finally {
      if (conn) conn.release();
    }
  } else {
    res.status(403).json({ sheets: false, error: "User authentication failed" });
  }
}
