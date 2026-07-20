// pages/api/goals.ts
// CRUD + Reihenfolge für die Ziele eines Nutzers.
// Ein Ziel ist der Überpunkt und hat abhakbare Meilensteine als Unterpunkte.
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../utils/db";
import { getAuthenticatedUser } from "../../utils/auth";

// Tags sind Kurse/Themen und werden immer klein geschrieben gespeichert (EiP -> eip)
function normalizeTag(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const tag = value.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 64);
  return tag || null;
}

// Farbe des Tags, nur Hex-Werte werden übernommen
function normalizeColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return /^#[0-9a-fA-F]{6}$/.test(value.trim()) ? value.trim().toLowerCase() : null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await getAuthenticatedUser(req);

  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const userId = user.id;
  let conn;

  try {
    const pool = getPool();
    conn = await pool.getConnection();

    switch (req.method) {
      case "GET": {
        // eine vom Nutzer gesetzte position hat Vorrang
        const rows: any = await conn.execute(
          "SELECT id, title, description, tag, tag_color, position, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, created_at FROM goal WHERE user_id = ? ORDER BY position ASC, created_at ASC, id ASC",
          [userId]
        );
        const goals: any[] = Array.isArray(rows) ? rows : [];
        // Meilensteine zu allen Zielen des Nutzers laden und einhängen.
        // Abschluss eines Ziels wird aus den Meilensteinen abgeleitet.
        const milestones: any = await conn.execute(
          `SELECT ms.id, ms.goal_id, ms.title, ms.position, ms.completed_at, ms.created_at
             FROM goal_milestone ms
             JOIN goal g ON g.id = ms.goal_id
            WHERE g.user_id = ?
            ORDER BY ms.position ASC, ms.created_at ASC, ms.id ASC`,
          [userId]
        );
        const byGoal = new Map<number, any[]>();
        for (const ms of Array.isArray(milestones) ? milestones : []) {
          const list = byGoal.get(ms.goal_id) ?? [];
          list.push(ms);
          byGoal.set(ms.goal_id, list);
        }
        const result = goals.map((g) => ({ ...g, milestones: byGoal.get(g.id) ?? [] }));
        return res.status(200).json(result);
      }

      case "POST": {
        const { title, description, tag, tag_color } = req.body;
        // Neue Ziele ans Ende der aktuellen Reihenfolge hängen
        const maxRows: any = await conn.execute(
          "SELECT COALESCE(MAX(position), -1) AS maxPos FROM goal WHERE user_id = ?",
          [userId]
        );
        const nextPos = Number(maxRows?.[0]?.maxPos ?? -1) + 1;
        const insertResult: any = await conn.execute(
          "INSERT INTO goal (user_id, title, description, tag, tag_color, position) VALUES (?, ?, ?, ?, ?, ?)",
          [userId, title ?? "", description ?? "", normalizeTag(tag), normalizeColor(tag_color), nextPos]
        );
        const newId = (insertResult as any).insertId;
        if (!newId) {
          return res.status(500).json({ message: "Ziel konnte nicht erstellt werden." });
        }
        const newRows: any = await conn.execute(
          "SELECT id, title, description, tag, tag_color, position, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, created_at FROM goal WHERE id = ?",
          [newId]
        );
        if (newRows && Array.isArray(newRows) && newRows.length > 0) {
          return res.status(201).json({ ...newRows[0], milestones: [] });
        }
        return res.status(500).json({ message: "Ziel erstellt, aber konnte nicht abgerufen werden." });
      }

      case "PATCH": {
        const { id, title, description, due_date, tag, tag_color } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        // Abschluss des Ziels wird aus den Meilensteinen abgeleitet
        await conn.execute(
          "UPDATE goal SET title = ?, description = ?, due_date = ?, tag = ?, tag_color = ? WHERE id = ? AND user_id = ?",
          [title ?? "", description ?? "", due_date ? due_date : null, normalizeTag(tag), normalizeColor(tag_color), id, userId]
        );
        return res.status(200).json({ message: "Goal updated" });
      }

      case "PUT": {
        // Reihenfolge per Drag-and-drop speichern, order ist ids der karten in neuer Reihenfolge.
        const { order } = req.body;
        if (!Array.isArray(order)) {
          return res.status(400).json({ message: "order muss ein Array von IDs sein" });
        }
        for (let i = 0; i < order.length; i++) {
          await conn.execute("UPDATE goal SET position = ? WHERE id = ? AND user_id = ?", [i, order[i], userId]);
        }
        return res.status(200).json({ message: "Goal order updated" });
      }

      case "DELETE": {
        const { id } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        await conn.execute("DELETE FROM goal WHERE id = ? AND user_id = ?", [id, userId]);
        return res.status(200).json({ message: "Goal deleted" });
      }

      default:
        res.setHeader("Allow", ["GET", "POST", "PATCH", "PUT", "DELETE"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error("Goals API Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
