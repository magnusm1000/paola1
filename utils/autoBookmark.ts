import type { PoolConnection } from "mariadb";


const AUTO_BOOKMARK_THRESHOLD_SECONDS = 25 * 60; // sekunden die nötig sind, damit eine aufgabe ein bookmark bekommt

/**
 * Stellt fest ob (userId, excerciseId) gültig für ein automatisches Bookmmrk ist
 * - übersprungen, wenn user.auto_bookmark = 1
 * - wenn bookmark mit is_deleted = 1 schon in db exisiert, wird es übersprungen/wird nicht wieder hinzugefügt
 *
 **/

export async function maybeAutoBookmark(conn: PoolConnection, userId: number, exerciseId: number,): Promise<void> {
  const prefRows = await conn.query(
    "SELECT auto_bookmark FROM preferences WHERE user_id = ?",
    [userId],
  );
  if (!prefRows[0] || !prefRows[0].auto_bookmark) return;

  const sumRows = await conn.query(
    "SELECT COALESCE(SUM(duration), 0) AS total FROM study_log WHERE student_id = ? AND exercise_id = ?",
    [userId, exerciseId],
  );
  const total = Number(sumRows[0]?.total ?? 0);
  if (total <= 0 || total > AUTO_BOOKMARK_THRESHOLD_SECONDS) return;

  const existing = await conn.query(
    "SELECT id, is_deleted, auto_created FROM bookmark WHERE user_id = ? AND exercise_id = ?",
    [userId, exerciseId],
  );
  if (existing.length > 0) {
    const row = existing[0];
    if (row.is_deleted) return;
    if (!row.auto_created) {
      await conn.query("UPDATE bookmark SET auto_created = 1 WHERE id = ?", [row.id]);
    }
    return;
  }

  await conn.query(
    "INSERT INTO bookmark (user_id, exercise_id, user_created, auto_created) VALUES (?, ?, 0, 1)",
    [userId, exerciseId],
  );
}
