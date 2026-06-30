"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { StudyRole } from "../types/db";

// Eine Studie, in der der aktuelle Nutzer Mitglied ist (Antwort von /api/study/myStudies)
export interface MembershipStudy {
  id: number;
  owner_id: number;
  title: string;
  description: string;
  role: StudyRole;
  joined_at: string;
}

interface StudyContextType {
  studies: MembershipStudy[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [studies, setStudies] = useState<MembershipStudy[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/paola/api/study/myStudies");
      const data = res.ok ? await res.json() : { studies: [] };
      const list: MembershipStudy[] = Array.isArray(data.studies)
        ? data.studies.map((s: any) => ({ ...s, id: Number(s.id), owner_id: Number(s.owner_id) }))
        : [];
      setStudies(list);
    } catch (err) {
      console.error("StudyProvider load error:", err);
      setStudies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <StudyContext.Provider value={{ studies, loading, refresh: load }}>{children}</StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (context === undefined) {
    throw new Error("useStudy must be used within a StudyProvider");
  }
  return context;
}
