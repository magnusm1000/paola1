import { CourseRole } from "../types/db";
import { translations } from "./translations";

type T = (typeof translations)["DE"];

// Bildet eine Kursrolle auf den übersetzten Anzeigetext ab
export function roleLabel(role: CourseRole, t: T): string {
  switch (role) {
    case "tutor":
      return t.roleTutor;
    case "prof":
      return t.roleProf;
    case "forsch":
      return t.roleForsch;
    case "student":
    default:
      return t.roleStudent;
  }
}
