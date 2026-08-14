// pages/api/tasks.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../utils/db"; // Passt Ihren Pfad an
import { getCurrentUserId, canAccessCourseWithConn } from "../../utils/courseAccess";

// Der API-Handler wird für alle Methoden verwendet.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Identität wie in den Kurs-APIs bestimmen: erst Session-Cookie, dann SSO.
  // (Vorher nur SSO -> bei Cookie-Login wurden Fragen dem Fallback-Nutzer
  // zugeordnet, womit "privat" nicht mehr privat gewesen wäre.)
  const userId = await getCurrentUserId(req);

  if (userId == null) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  let conn;

  try {
    const pool = getPool();
    conn = await pool.getConnection();

    switch (req.method) {
      case "GET":
        // DIESE ABFRAGE RUFT ALLE TASKS DES AKTUELLEM BENUTZERS AB
        const tasks = await conn.execute(
          `SELECT t.id, t.text, t.completed, t.created_at, t.is_public, t.share_scope, t.course_id,
                  c.title AS course_title,
                  (SELECT COUNT(*) FROM task_vote v WHERE v.task_id = t.id) AS vote_count
             FROM tasks t
             LEFT JOIN course c ON c.id = t.course_id
            WHERE t.user_id = ? AND t.is_deleted = 0
            ORDER BY t.created_at DESC`,
          [userId]
        );
        // COUNT(*) liefert über den MariaDB-Connector ein BigInt, das sich nicht
        // als JSON serialisieren lässt -> hier auf number normalisieren.
        const tasksWithVotes = (Array.isArray(tasks) ? tasks : []).map((t: any) => ({
          ...t,
          vote_count: Number(t.vote_count ?? 0),
        }));
        return res.status(200).json(tasksWithVotes);

      case "POST": {
        // Task hinzufügen
        const { text, is_public, course_id, share_scope } = req.body;

        if (!text) return res.status(400).json({ message: "Text fehlt" });

        const publicStatus = is_public ? 1 : 0;
        // Reichweite einer geteilten Frage: ganzer Kurs oder nur Lehrende/Tutor:innen
        const shareScope = share_scope === "staff" ? "staff" : "course";
        // Kurszuordnung der offenen Frage
        const courseId = course_id != null && course_id !== "" ? Number(course_id) : null;

        // Öffentliche Fragen sind genau für die Mitglieder EINES Kurses sichtbar.
        // Ohne Kursbezug gäbe es keine definierte Zielgruppe -> nicht erlaubt.
        if (publicStatus === 1 && courseId == null) {
          return res.status(400).json({ message: "Public questions must belong to a course" });
        }
        // Nur in eigene Kurse posten
        if (courseId != null && !(await canAccessCourseWithConn(conn, userId, courseId))) {
          return res.status(403).json({ message: "No access to this course" });
        }

        // 1. Führe den INSERT aus
        const insertResult: any = await conn.execute(
          "INSERT INTO tasks (user_id, text, is_public, course_id, share_scope) VALUES (?, ?, ?, ?, ?)",
          [userId, text, publicStatus, courseId, shareScope]
        );

        const newId = (insertResult as any).insertId;
        // Sicherstellen, dass newId eine Zahl ist!!! Nötig?
        //  if (typeof newId === 'bigint') {
        //      newId = Number(newId);
        //  }
        if (!newId) {
          console.error("Datenbank hat keine InsertId zurückgegeben!");
          return res.status(500).json({ message: "The question could not be saved." });
        }
        console.log("Neuer Task erstellt mit ID:", newId);
        // 2. Ruft den erstellten Task mit allen Feldern (inkl. is_public) zurück
        const newTaskRows: any = await conn.execute(
          `SELECT t.id, t.text, t.completed, t.created_at, t.is_public, t.share_scope, t.course_id,
                  c.title AS course_title
             FROM tasks t
             LEFT JOIN course c ON c.id = t.course_id
            WHERE t.id = ?`,
          [newId]
        );

        if (newTaskRows && Array.isArray(newTaskRows) && newTaskRows.length > 0) {
          return res.status(201).json(newTaskRows[0]);
        } else {
          console.error("Konnte den neu erstellten Task nicht finden:", newId);
          return res.status(500).json({ message: "The question was created but could not be loaded." });
        }
      }

      case "PATCH": {
        // Task aktualisieren: erledigt-Status und/oder Sichtbarkeit
        const { id, completed, is_public, share_scope } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }
        if (typeof completed === "undefined" && typeof is_public === "undefined" && typeof share_scope === "undefined") {
          return res.status(400).json({ message: "No field to update was provided" });
        }

        if (typeof completed !== "undefined") {
          await conn.execute("UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?", [completed, id, userId]);
        }

        if (typeof is_public !== "undefined") {
          // Sichtbarkeit nachträglich ändern (privat <-> für den Kurs sichtbar).
          // Öffentlich geht nur mit Kursbezug, sonst gäbe es keine Zielgruppe.
          const rows: any = await conn.execute("SELECT course_id FROM tasks WHERE id = ? AND user_id = ?", [
            id,
            userId,
          ]);
          const task = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
          if (!task) {
            return res.status(404).json({ message: "Question not found" });
          }
          if (is_public && task.course_id == null) {
            return res.status(400).json({ message: "Public questions must belong to a course" });
          }
          await conn.execute("UPDATE tasks SET is_public = ? WHERE id = ? AND user_id = ?", [
            is_public ? 1 : 0,
            id,
            userId,
          ]);
          // Beim Teilen wird die Reichweite mitgeschickt; ohne Angabe bleibt
          // es beim bisherigen Wert.
          if (is_public && typeof share_scope !== "undefined") {
            await conn.execute("UPDATE tasks SET share_scope = ? WHERE id = ? AND user_id = ?", [
              share_scope === "staff" ? "staff" : "course",
              id,
              userId,
            ]);
          }
          // Beim Zurückschalten auf privat die Stimmen entfernen: die Frage ist
          // dann für niemanden mehr sichtbar.
          if (!is_public) {
            await conn.execute("DELETE FROM task_vote WHERE task_id = ?", [id]);
          }
        }

        return res.status(200).json({ message: "Task updated" });
      }

      case "DELETE": {
        // Task Soft-Delete (Markieren als gelöscht)
        const { id } = req.body;
        if (typeof id === "undefined") {
          return res.status(400).json({ message: "ID fehlt" });
        }

        await conn.execute("UPDATE tasks SET is_deleted = 1, deleted_at = NOW() WHERE id = ? AND user_id = ?", [
          id,
          userId,
        ]);
        return res.status(200).json({ message: "Task soft-deleted" });
      }

      default:
        res.setHeader("Allow", ["GET", "POST", "PATCH", "DELETE"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
