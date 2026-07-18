"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useCourse } from "../../../contexts/CourseContext";
import { useTranslation } from "../../../hooks/useTranslation";
import { Exercise_Sheet } from "../../../types/db";
import { pickCurrentSheet } from "../../../utils/sheetSchedule";

// Einstiegspunkt für Lernzeit aus der Navigation, leitet auf das erste
// Übungsblatt des aktuell gewählten Kurses weiter
export default function SheetIndex() {
  const router = useRouter();
  const { t } = useTranslation();
  const { selectedCourseId, loading } = useCourse();
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    if (loading) return;
    setEmpty(false);
    if (selectedCourseId == null) {
      setEmpty(true);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/paola/api/sheet/byCourse?course_id=${selectedCourseId}`);
        const data = await res.json();
        const sheets: Exercise_Sheet[] = Array.isArray(data.sheets) ? data.sheets : [];
        if (cancelled) return;
        // Zeitgesteuert das für heute aktuelle Blatt öffnen (statt einfach das erste).
        const current = pickCurrentSheet(sheets);
        if (current) {
          router.replace(`/self_assessment/sheet/${current.id}`);
        } else {
          setEmpty(true);
        }
      } catch (err) {
        console.error("SheetIndex load error:", err);
        if (!cancelled) setEmpty(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, selectedCourseId, router]);

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="w-full max-w-5xl">
        <p className="mt-4 text-gray-500">{empty ? t.sheetNoSheetsForCourse : t.loading}</p>
      </div>
    </div>
  );
}
