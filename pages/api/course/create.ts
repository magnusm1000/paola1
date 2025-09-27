import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { User } from "../../../types/db";
import getUser from "../helpers/getUser";
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary


export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    const pool = getPool()
    let conn;
    const { title, description } = req.body
  const user = await getAuthenticatedUser(req);
    

    if (user) {
        try {
            conn = await pool.getConnection()
            const db_response = await conn.query(
                "INSERT INTO course (owner_id, title, description) VALUES (?, ?, ?) ",
                [user.id, title, description]
            )

            if (db_response.affectedRows === 1) {
                res.status(200).json({
                    message: `New Course "${title}" created successfully.`,
                    course_id: db_response.insertId.toString()
                });
            } else {
                res.status(500).json({ error: "Failed to create Course" })
            }

        } catch (err) {
            console.log('ERROR inserting course into database: ' + err);
            res.status(500).json({ course_id: false, error: err })
        } finally {
            if (conn) return conn.release();
        }
    } else {
        res.status(403).json({ sheets: false, error: "User authentication failed" })
    }

}