// Zugriffsschutz auf Kursinhalte (Blätter, Aufgaben, öffentliche Fragen).
// Gegenstück zu utils/teachAuth.ts: dort geht es um die Lehrenden-Ansicht,
// hier um die Frage "darf dieser Nutzer die Inhalte dieses Kurses sehen?".
// Sichtbar ist ein Kurs für seine Mitglieder (course_membership, egal welche
// Rolle) und für den Besitzer des Kurses.
import type { NextApiRequest, NextApiResponse } from "next";
import type { GetServerSidePropsContext } from "next";
import { getPool } from "./db";
import { getSessionUserId } from "./session";
import { getAuthenticatedUser } from "./auth";

// Aktuelle userId aus Session-Cookie oder SSO-Header (identisch zu teachAuth).
export async function getCurrentUserId(req: NextApiRequest | GetServerSidePropsContext["req"]): Promise<number | null> {
  const sessionId = await getSessionUserId(req as any);
  if (sessionId != null) return sessionId;
  const ssoUser = await getAuthenticatedUser(req as any);
  return ssoUser ? Number(ssoUser.id) : null;
}

// Alle Kurs-IDs, auf die der Nutzer Zugriff hat (Mitgliedschaft oder Besitz).
export async function getAccessibleCourseIds(userId: number): Promise<number[]> {
  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query(
      `SELECT course_id AS id FROM course_membership WHERE user_id = ?
       UNION
       SELECT id FROM course WHERE owner_id = ?`,
      [userId, userId]
    );
    return Array.isArray(rows) ? rows.map((r: any) => Number(r.id)) : [];
  } catch (err) {
    console.error("Kurszugriff konnte nicht ermittelt werden:", err);
    return [];
  } finally {
    if (conn) conn.release();
  }
}

// Darf der Nutzer die Inhalte dieses Kurses sehen?
// Prüfung auf einer bereits geöffneten Verbindung. Wichtig für Handler, die
// schon eine Verbindung halten: der Pool hat nur 5 Verbindungen, verschachtelte
// getConnection()-Aufrufe können ihn blockieren.
export async function canAccessCourseWithConn(conn: any, userId: number, courseId: number): Promise<boolean> {
  const rows = await conn.query(
    `SELECT 1 FROM course_membership WHERE user_id = ? AND course_id = ?
       UNION
       SELECT 1 FROM course WHERE id = ? AND owner_id = ?
       LIMIT 1`,
    [userId, courseId, courseId, userId]
  );
  return Array.isArray(rows) && rows.length > 0;
}

// Kein devRole()-Bypass: der Zugriff hängt allein an den Daten (Mitgliedschaft
// bzw. Besitz), damit sich die Sperre auch lokal testen lässt.
export async function canAccessCourse(userId: number, courseId: number): Promise<boolean> {
  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    return await canAccessCourseWithConn(conn, userId, courseId);
  } catch (err) {
    console.error("Kurszugriffs-Prüfung fehlgeschlagen:", err);
    return false;
  } finally {
    if (conn) conn.release();
  }
}

// Kurse, in denen der Nutzer zum Lehrpersonal gehört (Rolle prof/forsch/tutor
// oder Besitzer des Kurses). Grundlage für offene Fragen, die nur an die
// Lehrenden/Tutor:innen und nicht an die Mitstudierenden gehen sollen.
export async function getStaffCourseIds(userId: number): Promise<number[]> {
  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query(
      `SELECT course_id AS id FROM course_membership
        WHERE user_id = ? AND role IN ('prof', 'forsch', 'tutor')
        UNION
       SELECT id FROM course WHERE owner_id = ?`,
      [userId, userId]
    );
    return Array.isArray(rows) ? rows.map((r: any) => Number(r.id)) : [];
  } catch (err) {
    console.error("Lehrenden-Rolle konnte nicht ermittelt werden:", err);
    return [];
  } finally {
    if (conn) conn.release();
  }
}

// Gehört der Nutzer im gegebenen Kurs zum Lehrpersonal?
export async function isCourseStaff(userId: number, courseId: number): Promise<boolean> {
  const staffCourses = await getStaffCourseIds(userId);
  return staffCourses.includes(courseId);
}

// Kurs-ID eines Blattes, oder null wenn es das Blatt nicht gibt.
export async function getSheetCourseId(sheetId: number): Promise<number | null> {
  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query("SELECT course_id FROM exercise_sheet WHERE id = ? LIMIT 1", [sheetId]);
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return Number(rows[0].course_id);
  } catch (err) {
    console.error("Blatt konnte nicht geladen werden:", err);
    return null;
  } finally {
    if (conn) conn.release();
  }
}

// Darf der Nutzer dieses Übungsblatt (und seine Aufgaben) sehen?
// Verhindert, dass man per URL /self_assessment/sheet/<id> auf Blätter fremder
// Kurse zugreift.
export async function canAccessSheet(userId: number, sheetId: number): Promise<boolean> {
  if (!Number.isFinite(sheetId)) return false;
  const courseId = await getSheetCourseId(sheetId);
  if (courseId == null) return false;
  return canAccessCourse(userId, courseId);
}

// API-Guard: liefert die userId oder beantwortet den Request selbst (401).
export async function requireUserApi(req: NextApiRequest, res: NextApiResponse): Promise<number | null> {
  const userId = await getCurrentUserId(req);
  if (userId == null) {
    res.status(401).json({ error: "Not logged in" });
    return null;
  }
  return userId;
}
