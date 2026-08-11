import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { Course, User } from "../../../types/db";
import getUser from "../helpers/getUser";
import { getAuthenticatedUser } from "../../../utils/auth"; // Adjust the path as necessary
import { devRole } from "../../../utils/devRole";

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
  let conn;
  const pool = getPool();

  const user = await getAuthenticatedUser(req);

  if (user) {
    try {
      conn = await pool.getConnection();
      // Mit dem Dev-Rollenschalter zählt der Kursbesitz nicht
      const courses: Course[] =
        devRole() === "prof"
          ? await conn.query("SELECT * FROM `course`")
          : await conn.query("SELECT * FROM `course` WHERE owner_id = ?", [user.id]);
      res.status(200).json({ courses: courses });
    } catch (err) {
      console.log(`Problem connecting to Database on ${process.env.DB_HOST} - Error:`);
      console.log(err);
      res.status(500).json({ courses: false, error: err });
    } finally {
      if (conn) conn.release();
    }
  } else {
    res.status(403).json({ sheets: false, error: "User authentication failed" });
  }
}
