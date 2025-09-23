import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../../utils/db";
const pool = getPool();
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM exercise_log WHERE id = ?",
      [id]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(404).json({ error: "Log not found" });
    }

    const log = rows[0];
    const answers = JSON.parse(log.answers || "{}");

    res.status(200).json({
      ...log,
      rating: answers.rating || null,
    });
  } catch (err: any) {
    console.error("DB select error:", err);
    res.status(500).json({ error: "Database fetch failed" });
  }
}
