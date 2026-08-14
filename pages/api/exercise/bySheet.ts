import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { Exercise } from "../../../types/db";
import { requireProfApi, ownsSheet } from "../../../utils/teachAuth";
import { requireUserApi, canAccessSheet } from "../../../utils/courseAccess";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { sheet_id } = req.query;
  if (!sheet_id || typeof sheet_id !== "string") {
    return res.status(400).json({ error: "sheet_id fehlt" });
  }

  // Lesen ist für Studierende nötig, aber nur für Blätter aus ihren eigenen Kursen
  if (req.method === "GET") {
    const userId = await requireUserApi(req, res);
    if (userId == null) return;
    if (!(await canAccessSheet(userId, Number(sheet_id)))) {
      return res.status(403).json({ error: "No access to this worksheet" });
    }
  }

  // alles Ändernde nur für Lehrende des Blattes
  if (req.method !== "GET") {
    const userId = await requireProfApi(req, res);
    if (userId == null) return;
    if (!(await ownsSheet(userId, Number(sheet_id)))) {
      return res.status(403).json({ error: "This worksheet does not belong to your account" });
    }
  }

  const pool = getPool();
  let conn;

  try {
    conn = await pool.getConnection();

    if (req.method === "GET") {
      const exercises: Exercise[] = await conn.query(
        "SELECT * FROM exercise WHERE sheet_id = ? ORDER BY position ASC, id ASC",
        [sheet_id]
      );
      return res.status(200).json(exercises);
    }

    if (req.method === "POST") {
      const { title, description, solution } = req.body;
      if (!title || typeof title !== "string") {
        return res.status(400).json({ error: "Titel fehlt" });
      }
      if (!description || typeof description !== "string") {
        return res.status(400).json({ error: "Beschreibung fehlt" });
      }
      if (!solution || typeof solution !== "string") {
        return res.status(400).json({ error: "Solution is missing" });
      }
      // Neue Aufgabe ans Ende der Blatt-Reihenfolge hängen
      const maxRows = await conn.query(
        "SELECT COALESCE(MAX(position), -1) AS maxPos FROM exercise WHERE sheet_id = ?",
        [sheet_id]
      );
      const nextPos = Number(maxRows?.[0]?.maxPos ?? -1) + 1;
      const result = await conn.query(
        "INSERT INTO exercise (sheet_id, title, description, solution, position) VALUES (?, ?, ?, ?, ?)",
        [sheet_id, title, description, solution, nextPos]
      );
      if (result.affectedRows !== 1) {
        return res.status(500).json({ error: "The task could not be created" });
      }
      const newExercise: Exercise[] = await conn.query("SELECT * FROM exercise WHERE id = ?", [result.insertId]);
      return res.status(201).json(newExercise[0]);
    }

    if (req.method === "PUT") {
      // Reihenfolge der Aufgaben eines Blattes speichern, order sind die ids in neuer Reihenfolge
      const { order } = req.body;
      if (!Array.isArray(order)) {
        return res.status(400).json({ error: "order muss ein Array von IDs sein" });
      }
      for (let i = 0; i < order.length; i++) {
        await conn.query("UPDATE exercise SET position = ? WHERE id = ? AND sheet_id = ?", [i, order[i], sheet_id]);
      }
      return res.status(200).json({ message: "Reihenfolge aktualisiert" });
    }

    if (req.method === "PATCH") {
      const { id, title, description, solution } = req.body;
      if (typeof id === "undefined") {
        return res.status(400).json({ error: "id fehlt" });
      }
      if (!title || typeof title !== "string") {
        return res.status(400).json({ error: "Titel fehlt" });
      }
      if (!description || typeof description !== "string") {
        return res.status(400).json({ error: "Beschreibung fehlt" });
      }
      if (!solution || typeof solution !== "string") {
        return res.status(400).json({ error: "Solution is missing" });
      }
      await conn.query("UPDATE exercise SET title = ?, description = ?, solution = ? WHERE id = ? AND sheet_id = ?", [
        title,
        description,
        solution,
        id,
        sheet_id,
      ]);
      return res.status(200).json({ message: "Task updated" });
    }

    if (req.method === "DELETE") {
      const { id } = req.body;
      if (typeof id === "undefined") {
        return res.status(400).json({ error: "id fehlt" });
      }
      await conn.query("DELETE FROM exercise WHERE id = ? AND sheet_id = ?", [id, sheet_id]);
      return res.status(200).json({ message: "Task deleted" });
    }

    res.setHeader("Allow", ["GET", "POST", "PUT", "PATCH", "DELETE"]);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err) {
    console.error("Error in exercise/bySheet api ", err);
    return res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
