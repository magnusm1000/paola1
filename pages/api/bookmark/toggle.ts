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
        // nur das aktuell aktive bookmark suchen (deleted_at IS NULL)
        const existing = await conn.query(
            "SELECT id FROM bookmark WHERE user_id = ? AND exercise_id = ? AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1",
            [user.id, exercise_id]
        );

        if (existing.length > 0) {
            // fall wenn bookmark manuell gelöscht wird -> deleted_at als flag setzen
            await conn.query(
                "UPDATE bookmark SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?",
                [existing[0].id]
            );
            res.status(200).json({ bookmarked: false });
        } else {
            // fall wenn bookmark gesetzt wird (auch nach vorherigem löschen) -> neue zeile
            await conn.query(
                "INSERT INTO bookmark (user_id, exercise_id, user_created_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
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
