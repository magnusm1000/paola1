import type { PoolConnection } from "mariadb";


const AUTO_BOOKMARK_THRESHOLD_SECONDS = 25 * 60; // sekunden die nötig sind, damit eine aufgabe ein bookmark bekommt

/**
 * Stellt fest ob (userId, excerciseId) gültig für ein automatisches Bookmmrk ist
 * - übersprungen, wenn user.auto_bookmark = 1
 * - wenn für die aufgabe schon eine zeile existiert (aktiv ODER gelöscht), wird
 *   nicht erneut automatisch gesetzt: aktiv = schon gebookmarkt, gelöscht = vom
 *   user bewusst entfernt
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
    "SELECT id, deleted_at, auto_created_at FROM bookmark WHERE user_id = ? AND exercise_id = ?",
    [userId, exerciseId],
  );
  if (existing.length > 0) {
    // aktive zeile (deleted_at IS NULL) -> schon gebookmarkt
    const active = existing.find((r: any) => r.deleted_at === null);
    if (active) {
      // aktives bookmark zusätzlich als automatisch markieren, falls noch nicht
      if (active.auto_created_at === null) {
        await conn.query("UPDATE bookmark SET auto_created_at = CURRENT_TIMESTAMP WHERE id = ?", [active.id]);
      }
    }
    // nur gelöschte zeilen -> vom user bewusst entfernt, nicht erneut setzen
    return;
  }

  await conn.query(
    "INSERT INTO bookmark (user_id, exercise_id, auto_created_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
    [userId, exerciseId],
  );
}
