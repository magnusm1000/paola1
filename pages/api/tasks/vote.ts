// pages/api/tasks/vote.ts
// Upvote auf eine öffentliche offene Frage setzen oder zurücknehmen (Toggle).
// Abstimmen darf nur, wer die Frage auch sehen darf (Mitglied im Kurs der Frage).
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { requireUserApi, canAccessCourse, isCourseStaff } from "../../../utils/courseAccess";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const userId = await requireUserApi(req, res);
  if (userId == null) return;

  const taskId = Number(req.body?.task_id);
  if (!Number.isFinite(taskId)) {
    return res.status(400).json({ message: "task_id fehlt" });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query(
      "SELECT id, user_id, course_id, is_public, is_deleted, share_scope FROM tasks WHERE id = ? LIMIT 1",
      [taskId]
    );
    const task = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    if (!task || Number(task.is_deleted) === 1) {
      return res.status(404).json({ message: "Question not found" });
    }
    // Private Fragen sind für niemanden sonst sichtbar und damit auch nicht abstimmbar
    if (Number(task.is_public) !== 1 || task.course_id == null) {
      return res.status(403).json({ message: "This question is not public" });
    }
    if (!(await canAccessCourse(userId, Number(task.course_id)))) {
      return res.status(403).json({ message: "No access to this course" });
    }
    // Nur an Lehrende/Tutor:innen gerichtete Fragen sind für Mitstudierende
    // unsichtbar - also auch nicht abstimmbar.
    if (
      task.share_scope === "staff" &&
      Number(task.user_id) !== userId &&
      !(await isCourseStaff(userId, Number(task.course_id)))
    ) {
      return res.status(403).json({ message: "This question is not visible to you" });
    }

    // Toggle: vorhandene Stimme entfernen, sonst eintragen
    const existing = await conn.query("SELECT id FROM task_vote WHERE task_id = ? AND user_id = ? LIMIT 1", [
      taskId,
      userId,
    ]);
    let hasVoted: boolean;
    if (Array.isArray(existing) && existing.length > 0) {
      await conn.query("DELETE FROM task_vote WHERE task_id = ? AND user_id = ?", [taskId, userId]);
      hasVoted = false;
    } else {
      await conn.query("INSERT INTO task_vote (task_id, user_id) VALUES (?, ?)", [taskId, userId]);
      hasVoted = true;
    }

    const countRows = await conn.query("SELECT COUNT(*) AS c FROM task_vote WHERE task_id = ?", [taskId]);
    const voteCount = Number(countRows?.[0]?.c ?? 0);

    return res.status(200).json({ task_id: taskId, has_voted: hasVoted, vote_count: voteCount });
  } catch (err) {
    console.error("Error in tasks/vote api ", err);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
