// pages/api/milestone-subtopics.ts
// CRUD + Abhaken + Reihenfolge für die Unterpunkte eines Meilensteins.
// Ein Unterpunkt gehört zu einem Meilenstein, der wiederum einem Nutzer gehört.
// Die Zugehörigkeit zum Nutzer wird über einen JOIN auf milestone abgesichert.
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
        const { milestone_id, title } = req.body;
        if (typeof milestone_id === "undefined") {
          return res.status(400).json({ message: "milestone_id fehlt" });
        }
        // Sicherstellen, dass der Meilenstein dem Nutzer gehört
        const owner: any = await conn.execute("SELECT id FROM milestone WHERE id = ? AND user_id = ?", [
          milestone_id,
          userId,
        ]);
        if (!Array.isArray(owner) || owner.length === 0) {
          return res.status(404).json({ message: "Meilenstein nicht gefunden" });
        }
        // Neuen Unterpunkt ans Ende der aktuellen Reihenfolge hängen
        const maxRows: any = await conn.execute(
          "SELECT COALESCE(MAX(position), -1) AS maxPos FROM milestone_subtopic WHERE milestone_id = ?",
          [milestone_id]
        );
        const nextPos = Number(maxRows?.[0]?.maxPos ?? -1) + 1;
        const insertResult: any = await conn.execute(
          "INSERT INTO milestone_subtopic (milestone_id, title, position) VALUES (?, ?, ?)",
          [milestone_id, title ?? "", nextPos]
        );
        const newId = (insertResult as any).insertId;
        if (!newId) {
          return res.status(500).json({ message: "Unterpunkt konnte nicht erstellt werden." });
        }
        const newRows: any = await conn.execute(
          "SELECT id, milestone_id, title, position, completed_at, created_at FROM milestone_subtopic WHERE id = ?",
          [newId]
        );
        if (newRows && Array.isArray(newRows) && newRows.length > 0) {
          return res.status(201).json(newRows[0]);
        }
        return res.status(500).json({ message: "Unterpunkt erstellt, aber konnte nicht abgerufen werden." });
      }

      case "PATCH": {
        const { id, title, done } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        // Wenn `done` mitgeschickt wird, nur den Abhak-Status umschalten.
        if (typeof done !== "undefined") {
          await conn.execute(
            `UPDATE milestone_subtopic s
               JOIN milestone m ON m.id = s.milestone_id
                SET s.completed_at = ?
              WHERE s.id = ? AND m.user_id = ?`,
            [done ? new Date() : null, id, userId]
          );
          return res.status(200).json({ message: "Subtopic toggled" });
        }
        await conn.execute(
          `UPDATE milestone_subtopic s
             JOIN milestone m ON m.id = s.milestone_id
              SET s.title = ?
            WHERE s.id = ? AND m.user_id = ?`,
          [title ?? "", id, userId]
        );
        return res.status(200).json({ message: "Subtopic updated" });
      }

      case "PUT": {
        // Reihenfolge der Unterpunkte eines Meilensteins per Drag-and-drop speichern.
        const { order } = req.body;
        if (!Array.isArray(order)) {
          return res.status(400).json({ message: "order muss ein Array von IDs sein" });
        }
        for (let i = 0; i < order.length; i++) {
          await conn.execute(
            `UPDATE milestone_subtopic s
               JOIN milestone m ON m.id = s.milestone_id
                SET s.position = ?
              WHERE s.id = ? AND m.user_id = ?`,
            [i, order[i], userId]
          );
        }
        return res.status(200).json({ message: "Subtopic order updated" });
      }

      case "DELETE": {
        const { id } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        await conn.execute(
          `DELETE s FROM milestone_subtopic s
             JOIN milestone m ON m.id = s.milestone_id
            WHERE s.id = ? AND m.user_id = ?`,
          [id, userId]
        );
        return res.status(200).json({ message: "Subtopic deleted" });
      }

      default:
        res.setHeader("Allow", ["POST", "PATCH", "PUT", "DELETE"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error("Milestone-Subtopics API Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
