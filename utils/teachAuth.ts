// Zugriffsschutz für die Teach-Ansicht (/teach und die zugehörigen APIs).
// Nur wer in mindestens einem Kurs die Rolle 'prof' hat, darf Kurse, Blätter
// und Aufgaben anlegen oder ändern.
import type { NextApiRequest, NextApiResponse } from "next";
import type { GetServerSidePropsContext, GetServerSidePropsResult } from "next";
import { getPool } from "./db";
import { getSessionUserId } from "./session";
import { getAuthenticatedUser } from "./auth";
import { devRole } from "./devRole";

export async function getCurrentUserId(req: NextApiRequest | GetServerSidePropsContext["req"]): Promise<number | null> {
  const sessionId = await getSessionUserId(req as any);
  if (sessionId != null) return sessionId;
  const ssoUser = await getAuthenticatedUser(req as any);
  return ssoUser ? Number(ssoUser.id) : null;
}

export async function isProf(userId: number): Promise<boolean> {
  if (devRole() === "prof") return true;
  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query("SELECT 1 FROM course_membership WHERE user_id = ? AND role = 'prof' LIMIT 1", [
      userId,
    ]);
    return Array.isArray(rows) && rows.length > 0;
  } catch (err) {
    console.error("Rollenprüfung fehlgeschlagen:", err);
    return false;
  } finally {
    if (conn) conn.release();
  }
}

// Prüft, ob der Kurs dem Nutzer gehört (Besitzer des Kurses)
export async function ownsCourse(userId: number, courseId: number): Promise<boolean> {
  if (devRole() === "prof") return true;
  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query("SELECT 1 FROM course WHERE id = ? AND owner_id = ? LIMIT 1", [courseId, userId]);
    return Array.isArray(rows) && rows.length > 0;
  } catch (err) {
    console.error("Kursbesitz-Prüfung fehlgeschlagen:", err);
    return false;
  } finally {
    if (conn) conn.release();
  }
}

// Prüft, ob das Blatt zu einem Kurs des Nutzers gehört
export async function ownsSheet(userId: number, sheetId: number): Promise<boolean> {
  if (devRole() === "prof") return true;
  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query(
      `SELECT 1 FROM exercise_sheet s JOIN course c ON c.id = s.course_id
        WHERE s.id = ? AND c.owner_id = ? LIMIT 1`,
      [sheetId, userId]
    );
    return Array.isArray(rows) && rows.length > 0;
  } catch (err) {
    console.error("Blattbesitz-Prüfung fehlgeschlagen:", err);
    return false;
  } finally {
    if (conn) conn.release();
  }
}

// API-Guard: gibt die userId zurück oder beantwortet den Request selbst
export async function requireProfApi(req: NextApiRequest, res: NextApiResponse): Promise<number | null> {
  const userId = await getCurrentUserId(req);
  if (userId == null) {
    res.status(401).json({ error: "Nicht angemeldet" });
    return null;
  }
  if (!(await isProf(userId))) {
    res.status(403).json({ error: "Kein Zugriff auf die Lehrenden-Ansicht" });
    return null;
  }
  return userId;
}

// Seiten-Guard für getServerSideProps der /teach Seiten
export async function requireProfPage(ctx: GetServerSidePropsContext): Promise<GetServerSidePropsResult<{}>> {
  const userId = await getCurrentUserId(ctx.req);
  if (userId == null || !(await isProf(userId))) {
    return { redirect: { destination: "/", permanent: false } };
  }
  return { props: {} };
}
