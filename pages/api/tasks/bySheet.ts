import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { Task } from "../../../types/db";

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
            const tasks: Task[] = await conn.query(
                "SELECT * FROM tasks WHERE sheet_id = ? AND is_deleted = 0 ORDER BY created_at ASC",
                [sheet_id]
            );
            return res.status(200).json(tasks);
        }

        if (req.method === "POST") {
            const { title, text } = req.body;
            if (!title || typeof title !== "string") {
                return res.status(400).json({ error: "Titel fehlt" });
            }
            if (!text || typeof text !== "string") {
                return res.status(400).json({ error: "Text fehlt" });
            }
            const result = await conn.query(
                // TODO user id erstmal harccoded auf 1 bis auth geht
                "INSERT INTO tasks (user_id, sheet_id, title, text) VALUES (1, ?, ?, ?)",
                [sheet_id, title, text]
            );
            if (result.affectedRows !== 1) {
                return res.status(500).json({ error: "Task konnte nicht erstellt werden" });
            }
            const newTask: Task[] = await conn.query(
                "SELECT * FROM tasks WHERE id = ?",
                [result.insertId]
            );
            return res.status(201).json(newTask[0]);
        }

        if (req.method === "PATCH") {
            const { id, title, text } = req.body;
            if (typeof id === "undefined") {
                return res.status(400).json({ error: "id fehlt" });
            }
            if (!title || typeof title !== "string") {
                return res.status(400).json({ error: "Titel fehlt" });
            }
            if (!text || typeof text !== "string") {
                return res.status(400).json({ error: "Text fehlt" });
            }
            await conn.query(
                "UPDATE tasks SET title = ?, text = ? WHERE id = ? AND sheet_id = ?",
                [title, text, id, sheet_id]
            );
            return res.status(200).json({ message: "Task aktualisiert" });
        }

        if (req.method === "DELETE") {
            const { id } = req.body;
            if (typeof id === "undefined") {
                return res.status(400).json({ error: "id fehlt" });
            }
            await conn.query(
                "UPDATE tasks SET is_deleted = 1, deleted_at = NOW() WHERE id = ? AND sheet_id = ?",
                [id, sheet_id]
            );
            return res.status(200).json({ message: "Task gelöscht" });
        }

        res.setHeader("Allow", ["GET", "POST", "PATCH", "DELETE"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    } catch (err) {
        console.error("Error in tasks/bySheet api ", err);
        return res.status(500).json({ error: "Internal Server Error" });
    } finally {
        if (conn) conn.release();
    }
}
