import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";

export default async function PUT(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    const { sheet_id, title, valid_from, valid_until } = req.body;

    if (!sheet_id || !title) {
        return res.status(400).json({ error: "sheet_id and title are required" });
    }

    if (typeof sheet_id !== 'number' || typeof title !== 'string') {
        return res.status(400).json({ error: "Invalid data types for sheet_id or title" });
    }

    // TODO: authenticate user

    const pool = getPool();
    let conn;

    try {
        conn = await pool.getConnection();

        const db_response = await conn.query(
            "UPDATE exercise_sheet SET title = ?, valid_from = ?, valid_until = ? WHERE id = ?",
            [title, valid_from || null, valid_until || null, sheet_id]
        );

        if (db_response.affectedRows === 1) {
            res.status(200).json({
                message: `Sheet "${title}" updated successfully.`,
                sheet_id: sheet_id
            });
        } else {
            res.status(500).json({ error: "Failed to update sheet" });
        }

    } catch (err) {
        console.error('Error updating sheet in database: ', err);
        res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}
