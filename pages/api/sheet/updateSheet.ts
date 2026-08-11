import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { requireProfApi, ownsSheet } from "../../../utils/teachAuth";
import fs from "fs";
import path from "path";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "20mb",
    },
  },
};

export default async function PUT(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  const { sheet_id, title, valid_from, valid_until, pdf_base64, pdf_filename } = req.body;

  if (!sheet_id || !title) {
    return res.status(400).json({ error: "sheet_id and title are required" });
  }

  if (typeof sheet_id !== "number" || typeof title !== "string") {
    return res.status(400).json({ error: "Invalid data types for sheet_id or title" });
  }

  const userId = await requireProfApi(req, res);
  if (userId == null) return;
  if (!(await ownsSheet(userId, sheet_id))) {
    return res.status(403).json({ error: "Blatt gehört nicht zu diesem Konto" });
  }

  const pool = getPool();
  let conn;

  try {
    conn = await pool.getConnection();

    let pdf_path: string | undefined = undefined;

    if (pdf_base64 && pdf_filename) {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "sheets");
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      const safeName = pdf_filename.replace(/[^a-zA-Z0-9._-]/g, "_");
      const fileName = `${sheet_id}_${safeName}`;
      fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(pdf_base64, "base64"));
      pdf_path = `/uploads/sheets/${fileName}`;
    }

    const db_response =
      pdf_path !== undefined
        ? await conn.query(
            "UPDATE exercise_sheet SET title = ?, valid_from = ?, valid_until = ?, pdf_path = ? WHERE id = ?",
            [title, valid_from || null, valid_until || null, pdf_path, sheet_id]
          )
        : await conn.query("UPDATE exercise_sheet SET title = ?, valid_from = ?, valid_until = ? WHERE id = ?", [
            title,
            valid_from || null,
            valid_until || null,
            sheet_id,
          ]);

    if (db_response.affectedRows === 1) {
      res.status(200).json({
        message: `Sheet "${title}" updated successfully.`,
        sheet_id: sheet_id,
      });
    } else {
      res.status(500).json({ error: "Failed to update sheet" });
    }
  } catch (err) {
    console.error("Error updating sheet in database: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
