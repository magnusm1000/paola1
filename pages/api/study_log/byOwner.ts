import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import getUser from "../helpers/getUser";
import getSheet from "../helpers/getSheet";
import { User } from "../../../types/db";
import { getAuthenticatedUser } from "../../../utils/auth"; // Adjust the path as necessary

export default async function getLogsByOwner(req: NextApiRequest, res: NextApiResponse) {
  let conn;
  const pool = getPool();

  const user = await getAuthenticatedUser(req);

  if (user) {
    try {
      conn = await pool.getConnection();
      const latestSheet = await getSheet(user.id);
      // Optional nach Kurs filtern: study_log hat keine course_id, daher über das
      // zugehörige Übungsblatt (exercise_sheet.course_id) joinen.
      const { course_id } = req.query;
      const logs = course_id
        ? await conn.query(
            "SELECT sl.* FROM study_log sl JOIN exercise_sheet es ON sl.sheet_id = es.id WHERE sl.student_id = ? AND es.course_id = ?",
            [user.id, course_id]
          )
        : await conn.query("SELECT * FROM study_log WHERE student_id = ?", [user.id]);
      res.status(200).json({ logs: logs, latestSheet: latestSheet });
    } catch (err) {
      console.log("Error: " + err);
      res.status(500).json({ logs: false, error: err });
    } finally {
      if (conn) return conn.release();
    }
  } else {
    res.status(403).json({ sheets: false, error: "User authentication failed" });
  }
}
