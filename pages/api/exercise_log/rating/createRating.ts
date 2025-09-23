import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../../utils/db"; // DB-Connection (MariaDB/MySQL)
const pool = getPool();
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { exercise_id, answers, notes } = req.body;

    // Stelle sicher, dass answers.rating existiert
    const parsed = JSON.parse(answers);
    if (!parsed.rating) {
      return res.status(400).json({ error: "rating is required" });
    }

    await pool.query(
      `INSERT INTO exercise_log (exercise_id, answers, notes, created_at) 
       VALUES (?, ?, ?, NOW())`,
      [exercise_id, JSON.stringify({ rating: parsed.rating }), notes || ""]
    );

    res.status(200).json({ success: true });
  } catch (err: any) {
    console.error("DB insert error:", err);
    res.status(500).json({ error: "Database insert failed" });
  }
}
