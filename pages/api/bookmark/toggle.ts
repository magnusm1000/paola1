import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getAuthenticatedUser } from "../../../utils/auth";

export default async function toggleBookmark(req: NextApiRequest, res: NextApiResponse) {
    let conn;
    const pool = getPool();

    const user = await getAuthenticatedUser(req);

    if (!user) {
        return res.status(403).json({ error: "User authentication failed" });
    }

    const { exercise_id } = req.body;
    if (!exercise_id) {
        return res.status(400).json({ error: "exercise_id is required" });
    }

    try {
        conn = await pool.getConnection();
        const existing = await conn.query(
            "SELECT id FROM bookmark WHERE user_id = ? AND exercise_id = ?",
            [user.id, exercise_id]
        );

        if (existing.length > 0) {
            await conn.query("DELETE FROM bookmark WHERE user_id = ? AND exercise_id = ?", [user.id, exercise_id]);
            res.status(200).json({ bookmarked: false });
        } else {
            await conn.query("INSERT INTO bookmark (user_id, exercise_id) VALUES (?, ?)", [user.id, exercise_id]);
            res.status(200).json({ bookmarked: true });
        }
    } catch (err) {
        console.error("Error toggling bookmark:", err);
        res.status(500).json({ error: "Internal Server Error" });
    } finally {
        if (conn) conn.release();
    }
}
