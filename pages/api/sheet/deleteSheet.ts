import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { requireProfApi, ownsSheet } from "../../../utils/teachAuth";

export default async function DELETE(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  const { sheet_id } = req.body;

  if (!sheet_id) {
    return res.status(400).json({ error: "sheet_id is required" });
  }

  if (typeof sheet_id !== "number") {
    return res.status(400).json({ error: "Invalid data type for sheet_id" });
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

    const db_response = await conn.query("DELETE FROM exercise_sheet WHERE id = ?", [sheet_id]);

    if (db_response.affectedRows === 1) {
      res.status(200).json({
        message: `Sheet with ID "${sheet_id}" deleted successfully.`,
      });
    } else {
      res.status(500).json({ error: "Failed to delete sheet" });
    }
  } catch (err) {
    console.error("Error deleting sheet from database: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
