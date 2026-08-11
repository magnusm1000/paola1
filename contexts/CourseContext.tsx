"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { CourseRole } from "../types/db";
import { devRole } from "../utils/devRole";

// Ein Kurs, in dem der aktuelle Nutzer Mitglied ist (Antwort von /api/course/myCourses)
export interface MembershipCourse {
  id: number;
  owner_id: number;
  title: string;
  description: string;
  role: CourseRole;
  joined_at: string;
}

interface CourseContextType {
  courses: MembershipCourse[];
  loading: boolean;
  selectedCourseId: number | null;
  selectedCourse: MembershipCourse | null;
  selectedRole: CourseRole | null;
  setSelectedCourseId: (id: number) => void;
  refresh: () => Promise<void>;
}

const STORAGE_KEY = "selectedCourseId";

const CourseContext = createContext<CourseContextType | undefined>(undefined);

export function CourseProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<MembershipCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseIdState] = useState<number | null>(null);

  const setSelectedCourseId = useCallback((id: number) => {
    setSelectedCourseIdState(id);
    try {
      localStorage.setItem(STORAGE_KEY, String(id));
    } catch {
      // localStorage kann theoretisch fehlen
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/paola/api/course/myCourses");
      // keine Kurse, nicht abstürzen
      const data = res.ok ? await res.json() : { courses: [] };
      const list: MembershipCourse[] = Array.isArray(data.courses)
        ? data.courses.map((c: any) => ({ ...c, id: Number(c.id), owner_id: Number(c.owner_id) }))
        : [];
      setCourses(list);

      let stored: number | null = null;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        stored = raw != null ? Number(raw) : null;
      } catch {
        stored = null;
      }
      const valid = stored != null && list.some((c) => c.id === stored);
      setSelectedCourseIdState(valid ? stored : list.length > 0 ? list[0].id : null);
    } catch (err) {
      console.error("CourseProvider load error:", err);
      setCourses([]);
      setSelectedCourseIdState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ?? null;
  // In der Entwicklung Rolle per NEXT_PUBLIC_DEV_ROLE in env überschrieben werden
  const selectedRole = devRole() ?? (selectedCourse ? selectedCourse.role : null);

  return (
    <CourseContext.Provider
      value={{
        courses,
        loading,
        selectedCourseId,
        selectedCourse,
        selectedRole,
        setSelectedCourseId,
        refresh: load,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
}

export function useCourse() {
  const context = useContext(CourseContext);
  if (context === undefined) {
    throw new Error("useCourse must be used within a CourseProvider");
  }
  return context;
}
