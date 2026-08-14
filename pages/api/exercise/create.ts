import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { requireProfApi, ownsSheet } from "../../../utils/teachAuth";

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS"); // Erlaubt GET und OPTIONS
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  const { sheet_id, title, description, solution } = req.body;

  if (!sheet_id || !title || !description || !solution) {
    return res.status(400).json({ error: "Sheet identifier, title, description and solution are required" });
  }

  if (
    typeof sheet_id !== "number" ||
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof solution !== "string"
  ) {
    return res.status(400).json({ error: "One of the given values is of incorrect datatype." });
  }

  const userId = await requireProfApi(req, res);
  if (userId == null) return;
  if (!(await ownsSheet(userId, sheet_id))) {
    return res.status(403).json({ error: "This worksheet does not belong to your account" });
  }

  const pool = getPool();
  let conn;

  try {
    conn = await pool.getConnection();

    // Neue Aufgabe ans Ende der Blatt-Reihenfolge hängen
    const maxRows = await conn.query("SELECT COALESCE(MAX(position), -1) AS maxPos FROM exercise WHERE sheet_id = ?", [
      sheet_id,
    ]);
    const nextPos = Number(maxRows?.[0]?.maxPos ?? -1) + 1;
    const result = await conn.query(
      "INSERT INTO exercise (sheet_id, title, description, solution, position) VALUES (?, ?, ?, ?, ?)",
      [sheet_id, title, description, solution, nextPos]
    );

    if (result.affectedRows === 1) {
      res.status(200).json({
        message: "Exercise created successfully",
        exercise_id: result.insertId.toString(),
      });
    } else {
      res.status(500).json({ error: "Failed to create exercise" });
    }
  } catch (err) {
    console.error("Error inserting into database: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
