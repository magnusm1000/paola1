import { CourseRole } from "../types/db";

// Rolle eines Nutzers ist pro Kurs in course_membership.role gepspeichert
// Der gleicher Nutzer kann in verschiednene Kursen verschiedene Rollen haben
// (0 = Lehrende/Admin, 1 = Studierende, 2 = Tutor).
export function roleToIsTutor(role: CourseRole): number {
  switch (role) {
    case "tutor":
      return 2;
    case "prof":
    case "forsch":
      return 0;
    case "student":
    default:
      return 1;
  }
}
