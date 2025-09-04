import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { User } from "../../../types/db";
import getUser from "../helpers/getUser";

/* chatGPT Lösung*/
export default async function PUT(req: NextApiRequest, res: NextApiResponse) {
    const pool = getPool();
    let conn;
    const { courseId, title, description } = req.body;
    let user: User | null = null;

    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user']);
    } else {
        user = await getUser("armin@lmu.de"); // BACKUP falls keine Eingabe von USER vgl. sso:_id
    }

    if (user) {
        try {
            conn = await pool.getConnection();
            const db_response = await conn.query(
                "UPDATE course SET title = ?, description = ? WHERE id = ? AND owner_id = ?",
                [title, description, courseId, user.id]
            );

            if (db_response.affectedRows === 1) {
                res.status(200).json({
                    message: `Course "${title}" updated successfully.`,
                    course_id: courseId
                });
            } else {
                res.status(500).json({ error: "Failed to update Course" });
            }

        } catch (err) {
            console.log('ERROR updating course in database: ' + err);
            res.status(500).json({ course_id: false, error: err });
        } finally {
            if (conn) return conn.release();
        }
    } else {
        res.status(403).json({ sheets: false, error: "User authentication failed" });
    }
}