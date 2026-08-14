import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { requireProfApi, ownsCourse } from "../../../utils/teachAuth";
import { normalizeSheetDate } from "../../../utils/sheetSchedule";
import fs from "fs";
import path from "path";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "20mb",
    },
  },
};

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS"); // Erlaubt GET und OPTIONS
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  const { course_id, sheet_title, valid_from, valid_until, pdf_base64, pdf_filename } = req.body;

  if (!course_id || !sheet_title) {
    return res.status(400).json({ error: "course_id and sheet_title are required" });
  }

  if (typeof course_id !== "number" || typeof sheet_title !== "string") {
    return res.status(400).json({ error: "Invalid data types for course_id or sheet_title" });
  }

  const userId = await requireProfApi(req, res);
  if (userId == null) return;
  if (!(await ownsCourse(userId, course_id))) {
    return res.status(403).json({ error: "This course does not belong to your account" });
  }

  const pool = getPool();
  let conn;

  try {
    conn = await pool.getConnection();

    const result = await conn.query(
      "INSERT INTO exercise_sheet (title, course_id, valid_from, valid_until) VALUES (?, ?, ?, ?)",
      [sheet_title, course_id, normalizeSheetDate(valid_from), normalizeSheetDate(valid_until)]
    );

    // insert also sollte nur 1 sein
    if (result.affectedRows !== 1) {
      return res.status(500).json({ error: "Failed to create sheet" });
    }

    const sheet_id = result.insertId.toString();
    let pdf_path: string | null = null;

    if (pdf_base64 && pdf_filename) {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "sheets");
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      const safeName = pdf_filename.replace(/[^a-zA-Z0-9._-]/g, "_");
      const fileName = `${sheet_id}_${safeName}`;
      fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(pdf_base64, "base64"));
      pdf_path = `/uploads/sheets/${fileName}`;
      await conn.query("UPDATE exercise_sheet SET pdf_path = ? WHERE id = ?", [pdf_path, sheet_id]);
    }

    res.status(200).json({
      message: "Sheet created successfully",
      sheet_id,
      pdf_path,
    });
  } catch (err) {
    console.error("Error inserting into database: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
