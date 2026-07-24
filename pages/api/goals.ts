// pages/api/goals.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../utils/db";
import { getAuthenticatedUser } from "../../utils/auth";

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
          `SELECT g.id, g.title, g.description, g.position, g.course_id, c.title AS course_title,
                  DATE_FORMAT(g.due_date, '%Y-%m-%d') AS due_date, g.created_at
             FROM goal g
             LEFT JOIN course c ON c.id = g.course_id
            WHERE g.user_id = ?
            ORDER BY g.position ASC, g.created_at ASC, g.id ASC`,
          [userId]
        );
        const goals: any[] = Array.isArray(rows) ? rows : [];
        // Meilensteine zu allen Zielen des Nutzers laden und einhängen.
        // Abschluss eines Ziels wird aus seinen Meilensteinen abgeleitet.
        const milestones: any = await conn.execute(
          `SELECT m.id, m.goal_id, m.title, m.position, m.completed_at, m.created_at
             FROM milestone m
             JOIN goal g ON g.id = m.goal_id
            WHERE g.user_id = ?
            ORDER BY m.position ASC, m.created_at ASC, m.id ASC`,
          [userId]
        );
        const byGoal = new Map<number, any[]>();
        for (const m of Array.isArray(milestones) ? milestones : []) {
          const list = byGoal.get(m.goal_id) ?? [];
          list.push(m);
          byGoal.set(m.goal_id, list);
        }
        const result = goals.map((g) => ({ ...g, milestones: byGoal.get(g.id) ?? [] }));
        return res.status(200).json(result);
      }

      case "POST": {
        const { title, description, course_id, due_date, milestones } = req.body;
        // Neue Ziele ans Ende der aktuellen Reihenfolge hängen
        const maxRows: any = await conn.execute(
          "SELECT COALESCE(MAX(position), -1) AS maxPos FROM goal WHERE user_id = ?",
          [userId]
        );
        const nextPos = Number(maxRows?.[0]?.maxPos ?? -1) + 1;
        const insertResult: any = await conn.execute(
          "INSERT INTO goal (user_id, course_id, title, description, due_date, position) VALUES (?, ?, ?, ?, ?, ?)",
          [userId, course_id ?? null, title ?? "", description ?? "", due_date ? due_date : null, nextPos]
        );
        const newId = (insertResult as any).insertId;
        if (!newId) {
          return res.status(500).json({ message: "Ziel konnte nicht erstellt werden." });
        }
        // Optional gleich mit Meilensteinen anlegen (Generator-Dialog)
        if (Array.isArray(milestones)) {
          for (let i = 0; i < milestones.length; i++) {
            const msTitle = typeof milestones[i] === "string" ? milestones[i] : milestones[i]?.title;
            if (!msTitle) continue;
            await conn.execute("INSERT INTO milestone (goal_id, title, position) VALUES (?, ?, ?)", [
              newId,
              msTitle,
              i,
            ]);
          }
        }
        const newRows: any = await conn.execute(
          `SELECT g.id, g.title, g.description, g.position, g.course_id, c.title AS course_title,
                  DATE_FORMAT(g.due_date, '%Y-%m-%d') AS due_date, g.created_at
             FROM goal g
             LEFT JOIN course c ON c.id = g.course_id
            WHERE g.id = ?`,
          [newId]
        );
        const createdMilestones: any = await conn.execute(
          "SELECT id, goal_id, title, position, completed_at, created_at FROM milestone WHERE goal_id = ? ORDER BY position ASC",
          [newId]
        );
        if (newRows && Array.isArray(newRows) && newRows.length > 0) {
          return res
            .status(201)
            .json({ ...newRows[0], milestones: Array.isArray(createdMilestones) ? createdMilestones : [] });
        }
        return res.status(500).json({ message: "Ziel erstellt, aber konnte nicht abgerufen werden." });
      }

      case "PATCH": {
        const { id, title, description, due_date, course_id } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        // Abschluss des Ziels wird aus den Meilensteinen abgeleitet
        await conn.execute(
          "UPDATE goal SET title = ?, description = ?, due_date = ?, course_id = ? WHERE id = ? AND user_id = ?",
          [title ?? "", description ?? "", due_date ? due_date : null, course_id ?? null, id, userId]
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
