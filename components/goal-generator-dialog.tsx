"use client";

import React, { useMemo, useState } from "react";
import { X, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useTranslation } from "../hooks/useTranslation";
import { useCourse } from "../contexts/CourseContext";

interface GoalGeneratorDialogProps {
  onClose: () => void;
  onCreated: (goal: any) => void;
}

// Popup, das aus wenigen Angaben ein Ziel mit Meilensteinen erzeugt.
// Entweder aus den eingegebenen Schritten oder als Aufteilung in Wochenetappen.
export function GoalGeneratorDialog({ onClose, onCreated }: GoalGeneratorDialogProps) {
  const { t } = useTranslation();
  const { courses, selectedCourseId } = useCourse();
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState<number | "">(selectedCourseId ?? "");
  const [dueDate, setDueDate] = useState("");
  const [topics, setTopics] = useState("");
  const [weeks, setWeeks] = useState(0);
  const [busy, setBusy] = useState(false);

  const milestones = useMemo(() => {
    const fromTopics = topics
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (fromTopics.length > 0) return fromTopics;
    return Array.from({ length: weeks }, (_, i) => `${t.goalGeneratorWeeksOption} ${i + 1}: ${title || "…"}`);
  }, [topics, weeks, title, t]);

  const create = async () => {
    if (!title.trim() || milestones.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch("/paola/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: "",
          course_id: courseId === "" ? null : courseId,
          due_date: dueDate || null,
          milestones,
        }),
      });
      if (!res.ok) return;
      const created = await res.json();
      onCreated({ ...created, milestones: created.milestones ?? [] });
      onClose();
    } catch (e) {
      console.error("Fehler beim Generieren des Ziels:", e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-green-700 px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <Sparkles size={20} />
            <span className="text-lg font-semibold">{t.goalGeneratorTitle}</span>
          </div>
          <X size={22} className="cursor-pointer transition-opacity hover:opacity-70" onClick={onClose} />
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
          <p className="text-sm text-gray-600">{t.goalGeneratorDesc}</p>

          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            {t.goalGeneratorGoalLabel}
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.goalGeneratorGoalPlaceholder}
            />
          </label>

          {courses.length > 0 && (
            <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
              {t.goalGeneratorCourseLabel}
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value === "" ? "" : Number(e.target.value))}
                className="h-9 rounded-md border border-gray-300 px-2 text-sm"
              >
                <option value="">{t.goalCourseNone}</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            {t.goalGeneratorDateLabel}
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-9 rounded-md border border-gray-300 px-2 text-sm"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            {t.goalGeneratorTopicsLabel}
            <textarea
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              rows={4}
              placeholder={t.goalGeneratorTopicsPlaceholder}
              className="resize-none rounded-md border border-gray-300 p-2 text-sm"
            />
          </label>

          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            {t.goalGeneratorWeeksLabel}
            <input
              type="number"
              min={0}
              max={20}
              value={weeks}
              onChange={(e) => setWeeks(Math.max(0, Math.min(20, Number(e.target.value))))}
              disabled={topics.trim().length > 0}
              className="h-9 w-20 rounded-md border border-gray-300 px-2 text-sm disabled:bg-gray-100"
            />
          </label>

          {milestones.length > 0 ? (
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
              <p className="mb-1 text-xs font-semibold uppercase text-gray-500">{t.goalGeneratorPreview}</p>
              <ul className="list-disc pl-5 text-sm text-gray-700">
                {milestones.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm italic text-gray-400">{t.goalGeneratorEmpty}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose}>
            {t.cancelShort}
          </Button>
          <Button type="button" onClick={create} disabled={busy || !title.trim() || milestones.length === 0}>
            {t.goalGeneratorCreate}
          </Button>
        </div>
      </div>
    </div>
  );
}
