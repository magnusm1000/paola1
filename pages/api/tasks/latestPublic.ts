// pages/api/tasks/latestPublic.ts
// Liefert die zuletzt erstellte oeffentliche, noch offene Frage (ueber alle Nutzer hinweg)
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getAuthenticatedUser } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "GET") {
        res.setHeader("Allow", ["GET"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    const user = await getAuthenticatedUser(req);
    if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const pool = getPool();
    let conn;

    try {
        conn = await pool.getConnection();
        // is_public = oeffentlich, is_deleted/completed = noch verfuegbare/offene Frage
        const rows = await conn.query(
            `SELECT id, text, created_at
             FROM tasks
             WHERE is_public = 1 AND is_deleted = 0 AND completed = 0
             ORDER BY created_at DESC
             LIMIT 1`
        );

        // Bei keiner offenen oeffentlichen Frage: null zurueckgeben (Karte wird dann ausgeblendet)
        return res.status(200).json(rows.length > 0 ? rows[0] : null);
    } catch (err) {
        console.error("Error in tasks/latestPublic api ", err);
        return res.status(500).json({ message: "Internal Server Error" });
    } finally {
        if (conn) conn.release();
    }
}
