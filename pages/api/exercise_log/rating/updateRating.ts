import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../../utils/db";
const pool = getPool();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { id, rating, notes } = req.body;

    if (!id || !rating) {
      return res.status(400).json({ error: "id and rating are required" });
    }

    await pool.query(
      `UPDATE exercise_log 
       SET answers = ?, notes = ?, updated_at = NOW()
       WHERE id = ?`,
      [JSON.stringify({ rating }), notes || "", id]
    );

    res.status(200).json({ success: true });
  } catch (err: any) {
    console.error("DB update error:", err);
    res.status(500).json({ error: "Database update failed" });
  }
}
