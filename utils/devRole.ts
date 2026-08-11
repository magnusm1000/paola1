import { CourseRole } from "../types/db";

// Dev-Rollenschalter: NEXT_PUBLIC_DEV_ROLE=prof|tutor|student|forsch in .env.local
// erzwingt die Rolle, ohne dass man sich als anderer Nutzer anmelden muss.
// In der Produktion wird der Wert ignoriert.
const ROLES: CourseRole[] = ["student", "tutor", "prof", "forsch"];

export function devRole(): CourseRole | null {
  if (process.env.NODE_ENV === "production") return null;
  const value = process.env.NEXT_PUBLIC_DEV_ROLE as CourseRole | undefined;
  return value && ROLES.includes(value) ? value : null;
}
