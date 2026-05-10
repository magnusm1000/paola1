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
            "SELECT id, is_deleted FROM bookmark WHERE user_id = ? AND exercise_id = ?",
            [user.id, exercise_id]
        );

        if (existing.length > 0) {
            const row = existing[0];
            if (row.is_deleted) {
                // fall wenn bookmark nach dem löschen wieder manuell gesetzt wird
                await conn.query(
                    "UPDATE bookmark SET is_deleted = 0, deleted_at = NULL, user_created = 1 WHERE id = ?",
                    [row.id]
                );
                res.status(200).json({ bookmarked: true });
            } else {
                // fall wenn bookmark manuell gelöscht wird
                await conn.query(
                    "UPDATE bookmark SET is_deleted = 1, deleted_at = CURRENT_TIMESTAMP WHERE id = ?",
                    [row.id]
                );
                res.status(200).json({ bookmarked: false });
            }
        } else {
            // fall wenn neuer bookmark gesetzt wird
            await conn.query(
                "INSERT INTO bookmark (user_id, exercise_id, user_created, auto_created) VALUES (?, ?, 1, 0)",
                [user.id, exercise_id]
            );
            res.status(200).json({ bookmarked: true });
        }
    } catch (err) {
        console.error("Error toggling bookmark:", err);
        res.status(500).json({ error: "Internal Server Error" });
    } finally {
        if (conn) conn.release();
    }
}
