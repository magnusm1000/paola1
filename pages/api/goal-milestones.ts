// pages/api/goal-milestones.ts
// CRUD + Abhaken + Reihenfolge für die Meilensteine eines Ziels.
// Ein Meilenstein gehört zu einem Ziel, das wiederum einem Nutzer gehört.
// Die Zugehörigkeit zum Nutzer wird über einen JOIN auf goal abgesichert.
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
      case "POST": {
        const { goal_id, title } = req.body;
        if (typeof goal_id === "undefined") {
          return res.status(400).json({ message: "goal_id fehlt" });
        }
        // Sicherstellen, dass das Ziel dem Nutzer gehört
        const owner: any = await conn.execute("SELECT id FROM goal WHERE id = ? AND user_id = ?", [goal_id, userId]);
        if (!Array.isArray(owner) || owner.length === 0) {
          return res.status(404).json({ message: "Ziel nicht gefunden" });
        }
        // Neuen Meilenstein ans Ende der aktuellen Reihenfolge hängen
        const maxRows: any = await conn.execute(
          "SELECT COALESCE(MAX(position), -1) AS maxPos FROM goal_milestone WHERE goal_id = ?",
          [goal_id]
        );
        const nextPos = Number(maxRows?.[0]?.maxPos ?? -1) + 1;
        const insertResult: any = await conn.execute(
          "INSERT INTO goal_milestone (goal_id, title, position) VALUES (?, ?, ?)",
          [goal_id, title ?? "", nextPos]
        );
        const newId = (insertResult as any).insertId;
        if (!newId) {
          return res.status(500).json({ message: "Meilenstein konnte nicht erstellt werden." });
        }
        const newRows: any = await conn.execute(
          "SELECT id, goal_id, title, position, completed_at, created_at FROM goal_milestone WHERE id = ?",
          [newId]
        );
        if (newRows && Array.isArray(newRows) && newRows.length > 0) {
          return res.status(201).json(newRows[0]);
        }
        return res.status(500).json({ message: "Meilenstein erstellt, aber konnte nicht abgerufen werden." });
      }

      case "PATCH": {
        const { id, title, done } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        // Wenn `done` mitgeschickt wird, nur den Abhak-Status umschalten.
        if (typeof done !== "undefined") {
          await conn.execute(
            `UPDATE goal_milestone ms
               JOIN goal g ON g.id = ms.goal_id
                SET ms.completed_at = ?
              WHERE ms.id = ? AND g.user_id = ?`,
            [done ? new Date() : null, id, userId]
          );
          return res.status(200).json({ message: "Milestone toggled" });
        }
        await conn.execute(
          `UPDATE goal_milestone ms
             JOIN goal g ON g.id = ms.goal_id
              SET ms.title = ?
            WHERE ms.id = ? AND g.user_id = ?`,
          [title ?? "", id, userId]
        );
        return res.status(200).json({ message: "Milestone updated" });
      }

      case "PUT": {
        // Reihenfolge der Meilensteine eines Ziels per Drag-and-drop speichern.
        const { order } = req.body;
        if (!Array.isArray(order)) {
          return res.status(400).json({ message: "order muss ein Array von IDs sein" });
        }
        for (let i = 0; i < order.length; i++) {
          await conn.execute(
            `UPDATE goal_milestone ms
               JOIN goal g ON g.id = ms.goal_id
                SET ms.position = ?
              WHERE ms.id = ? AND g.user_id = ?`,
            [i, order[i], userId]
          );
        }
        return res.status(200).json({ message: "Milestone order updated" });
      }

      case "DELETE": {
        const { id } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        await conn.execute(
          `DELETE ms FROM goal_milestone ms
             JOIN goal g ON g.id = ms.goal_id
            WHERE ms.id = ? AND g.user_id = ?`,
          [id, userId]
        );
        return res.status(200).json({ message: "Milestone deleted" });
      }

      default:
        res.setHeader("Allow", ["POST", "PATCH", "PUT", "DELETE"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error("Goal-Milestones API Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
