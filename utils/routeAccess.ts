import { CourseRole } from "../types/db";

// Whitelist der Seiten je Rolle im aktiv gewählten Kurs. Verhindert, dass z.B.
// die Tutor-Sicht per URL auf Studierenden-Seiten wechselt.
// /teach ist zusätzlich serverseitig geschützt (utils/teachAuth.ts).
// "/login" und "/next_home_screen" sind für alle Rollen offen, damit der
// Anmeldeweg nicht von der Kursrolle abhängt.
const COMMON = ["/", "/login", "/next_home_screen", "/profile", "/survey"];

const ALLOWED: Record<CourseRole, string[]> = {
  student: [...COMMON, "/tasks", "/self_assessment", "/input_qr", "/user", "/under_construction"],
  tutor: [...COMMON, "/tasks", "/tutor"],
  prof: [...COMMON, "/tasks", "/tutor", "/teach", "/dashboard"],
  forsch: [...COMMON, "/dashboard"],
};

export function isRouteAllowed(role: CourseRole | null, pathname: string): boolean {
  // Ohne Kurs/Rolle greift die Whitelist nicht (z.B. Gastansicht)
  if (!role) return true;
  const allowed = ALLOWED[role] ?? [];
  return allowed.some((p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`)));
}
