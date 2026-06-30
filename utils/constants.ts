import type { PoolConnection } from "mariadb";

// Fester Demo-Kurs (siehe Seed in init-db.sql). Nutzer, die sich OHNE
// Aktivierungscode registrieren, werden diesem Kurs als 'student' zugeordnet,
// damit sie eine read-only Vorschau der App sehen. Sobald sie einem echten Kurs
// oder einer Studie beitreten, wird die Demo-Mitgliedschaft entfernt.
export const DEMO_COURSE_ID = 900;

// Entfernt die Demo-Kurs-Mitgliedschaft eines Nutzers (falls vorhanden).
// Wird beim Beitritt zu einem echten Kurs/einer Studie aufgerufen, damit die
// Vorschau verschwindet, sobald echte Inhalte vorhanden sind.
export async function dropDemoMembership(conn: PoolConnection, userId: number): Promise<void> {
  await conn.query("DELETE FROM `course_membership` WHERE user_id = ? AND course_id = ?", [userId, DEMO_COURSE_ID]);
}
