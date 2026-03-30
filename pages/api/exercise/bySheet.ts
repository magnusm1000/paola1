import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { Exercise } from "../../../types/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { sheet_id } = req.query;
    if (!sheet_id || typeof sheet_id !== "string") {
        return res.status(400).json({ error: "sheet_id fehlt" });
    }

    const pool = getPool();
    let conn;

    try {
        conn = await pool.getConnection();

        if (req.method === "GET") {
            const exercises: Exercise[] = await conn.query(
                "SELECT * FROM exercise WHERE sheet_id = ? ORDER BY id ASC",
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
                return res.status(400).json({ error: "Lösung fehlt" });
            }
            const result = await conn.query(
                "INSERT INTO exercise (sheet_id, title, description, solution) VALUES (?, ?, ?, ?)",
                [sheet_id, title, description, solution]
            );
            if (result.affectedRows !== 1) {
                return res.status(500).json({ error: "Aufgabe konnte nicht erstellt werden" });
            }
            const newExercise: Exercise[] = await conn.query(
                "SELECT * FROM exercise WHERE id = ?",
                [result.insertId]
            );
            return res.status(201).json(newExercise[0]);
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
                return res.status(400).json({ error: "Lösung fehlt" });
            }
            await conn.query(
                "UPDATE exercise SET title = ?, description = ?, solution = ? WHERE id = ? AND sheet_id = ?",
                [title, description, solution, id, sheet_id]
            );
            return res.status(200).json({ message: "Aufgabe aktualisiert" });
        }

        if (req.method === "DELETE") {
            const { id } = req.body;
            if (typeof id === "undefined") {
                return res.status(400).json({ error: "id fehlt" });
            }
            await conn.query(
                "DELETE FROM exercise WHERE id = ? AND sheet_id = ?",
                [id, sheet_id]
            );
            return res.status(200).json({ message: "Aufgabe gelöscht" });
        }

        res.setHeader("Allow", ["GET", "POST", "PATCH", "DELETE"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    } catch (err) {
        console.error("Error in exercise/bySheet api ", err);
        return res.status(500).json({ error: "Internal Server Error" });
    } finally {
        if (conn) conn.release();
    }
}
