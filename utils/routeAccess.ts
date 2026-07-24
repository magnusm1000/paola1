import { CourseRole } from "../types/db";

// Whitelist der Seiten je Rolle im aktiv gewählten Kurs. Verhindert, dass z.B.
// die Tutor-Sicht per URL auf Studierenden-Seiten wechselt.
// /teach ist zusätzlich serverseitig geschützt (utils/teachAuth.ts).
const ALLOWED: Record<CourseRole, string[]> = {
  student: ["/", "/tasks", "/self_assessment", "/survey", "/input_qr", "/profile"],
  tutor: ["/", "/tutor", "/survey", "/profile"],
  prof: ["/", "/tutor", "/teach", "/dashboard", "/survey", "/profile"],
  forsch: ["/", "/dashboard", "/survey", "/profile"],
};

export function isRouteAllowed(role: CourseRole | null, pathname: string): boolean {
  // Ohne Kurs/Rolle greift die Whitelist nicht (z.B. Gastansicht)
  if (!role) return true;
  const allowed = ALLOWED[role] ?? [];
  return allowed.some((p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`)));
}
