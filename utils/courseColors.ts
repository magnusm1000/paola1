// Feste Farbpalette für Kurs-Tags (Ziele, Fortschrittsbalken).
// Die Farbe ergibt sich aus der Kurs-ID, bleibt also über Seiten hinweg gleich.
const COURSE_COLORS = [
  { tag: "bg-sky-100 text-sky-800 border-sky-200", bar: "bg-sky-500" },
  { tag: "bg-violet-100 text-violet-800 border-violet-200", bar: "bg-violet-500" },
  { tag: "bg-amber-100 text-amber-800 border-amber-200", bar: "bg-amber-500" },
  { tag: "bg-emerald-100 text-emerald-800 border-emerald-200", bar: "bg-emerald-500" },
  { tag: "bg-rose-100 text-rose-800 border-rose-200", bar: "bg-rose-500" },
  { tag: "bg-teal-100 text-teal-800 border-teal-200", bar: "bg-teal-500" },
];

export function courseColor(courseId?: number | null) {
  if (!courseId) return { tag: "bg-gray-100 text-gray-600 border-gray-200", bar: "bg-gray-400" };
  return COURSE_COLORS[courseId % COURSE_COLORS.length];
}
