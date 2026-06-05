import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getAuthenticatedUser } from "../../../utils/auth";

export default async function getBookmarksByUser(req: NextApiRequest, res: NextApiResponse) {
    let conn;
    const pool = getPool();

    const user = await getAuthenticatedUser(req);

    if (!user) {
        return res.status(403).json({ error: "User authentication failed" });
    }

    try {
        conn = await pool.getConnection();
        const bookmarks = await conn.query(
            `SELECT b.id, b.exercise_id, b.created_at,
                    b.user_created_at, b.auto_created_at,
                    e.title AS exercise_title, e.sheet_id,
                    s.title AS sheet_title,
                    COALESCE(SUM(sl.duration), 0) AS total_duration
             FROM bookmark b
             JOIN exercise e ON e.id = b.exercise_id
             JOIN exercise_sheet s ON s.id = e.sheet_id
             LEFT JOIN study_log sl ON sl.exercise_id = b.exercise_id AND sl.student_id = b.user_id
             WHERE b.user_id = ? AND b.deleted_at IS NULL
             GROUP BY b.id, b.exercise_id, b.created_at, b.user_created_at, b.auto_created_at, e.title, e.sheet_id, s.title
             ORDER BY b.created_at DESC`,
            [user.id]
        );

        res.status(200).json({ bookmarks });
    } catch (err) {
        console.error("Error fetching bookmarks:", err);
        res.status(500).json({ error: "Internal Server Error" });
    } finally {
        if (conn) conn.release();
    }
}
