"use client";

import React, { useState, useEffect, useRef } from "react";
import { Plus, Trash2, GripVertical, CalendarClock, X, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "../utils/utils";
import { useTranslation } from "../hooks/useTranslation";
import { useCourse } from "../contexts/CourseContext";
import { courseColor } from "../utils/courseColors";
import { GoalGeneratorDialog } from "./goal-generator-dialog";

type Milestone = {
  id: number;
  goal_id: number;
  title: string;
  position?: number;
  completed_at?: string | null;
  created_at?: string;
};

type Goal = {
  id: number;
  title: string;
  description: string;
  position?: number;
  due_date?: string | null;
  course_id?: number | null;
  course_title?: string | null;
  created_at?: string;
  milestones: Milestone[];
};
const isDone = (g: Goal) => g.milestones.length > 0 && g.milestones.every((m) => m.completed_at);

// Ein Ziel ist überfällig, wenn ein Datum gesetzt ist das in der Vergangenheit liegt und wo noch nicht alle Meilensteine erledigt sind
function isOverdue(g: Goal): boolean {
  if (!g.due_date) return false;
  if (isDone(g)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(g.due_date) < today;
}

export function GoalsCard() {
  const { t } = useTranslation();
  const { courses } = useCourse();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGenerator, setShowGenerator] = useState(false);
  // Text der Eingabefelder zum Hinzufügen neuer Meilensteine (pro Ziel)
  const [newMilestone, setNewMilestone] = useState<Record<number, string>>({});

  // Drag-and-drop der Ziel-Karten
  const dragIndex = useRef<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragHandleId, setDragHandleId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/paola/api/goals");
        if (!res.ok) {
          setGoals([]);
          return;
        }
        const data = await res.json();
        const normalized: Goal[] = (Array.isArray(data) ? data : []).map((g: any) => ({
          ...g,
          milestones: Array.isArray(g.milestones) ? g.milestones : [],
        }));
        setGoals(normalized);
      } catch (e) {
        console.error("Fehler beim Laden der Ziele:", e);
        setGoals([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Ziele
  const addGoal = async () => {
    try {
      const res = await fetch("/paola/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", description: "" }),
      });
      if (!res.ok) return;
      const newGoal: Goal = await res.json();
      setGoals((prev) => [...prev, { ...newGoal, milestones: newGoal.milestones ?? [] }]);
    } catch (e) {
      console.error("Fehler beim Erstellen des Ziels:", e);
    }
  };

  const updateGoalField = (id: number, field: "title" | "description" | "due_date", value: string) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, [field]: value } : g)));
  };

  const saveGoal = async (g: Goal) => {
    try {
      await fetch("/paola/api/goals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: g.id,
          title: g.title,
          description: g.description,
          due_date: g.due_date || null,
          course_id: g.course_id ?? null,
        }),
      });
    } catch (e) {
      console.error("Fehler beim Speichern des Ziels:", e);
    }
  };

  // Datum direkt beim ändern speichern
  const saveDueDate = (id: number, value: string) => {
    const updated = goals.map((g) => (g.id === id ? { ...g, due_date: value || null } : g));
    setGoals(updated);
    const g = updated.find((x) => x.id === id);
    if (g) saveGoal(g);
  };

  // Kurs-Tag direkt beim Wechseln speichern
  const saveCourse = (id: number, value: string) => {
    const courseId = value === "" ? null : Number(value);
    const course = courses.find((c) => c.id === courseId);
    const updated = goals.map((g) =>
      g.id === id ? { ...g, course_id: courseId, course_title: course ? course.title : null } : g
    );
    setGoals(updated);
    const g = updated.find((x) => x.id === id);
    if (g) saveGoal(g);
  };

  const removeGoal = async (id: number) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    try {
      await fetch("/paola/api/goals", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (e) {
      console.error("Fehler beim Löschen des Ziels:", e);
    }
  };

  // Meilensteine

  const addMilestone = async (goalId: number) => {
    const title = (newMilestone[goalId] ?? "").trim();
    if (!title) return;
    setNewMilestone((prev) => ({ ...prev, [goalId]: "" }));
    try {
      const res = await fetch("/paola/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal_id: goalId, title }),
      });
      if (!res.ok) return;
      const created: Milestone = await res.json();
      setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, milestones: [...g.milestones, created] } : g)));
    } catch (e) {
      console.error("Fehler beim Erstellen des Meilensteins:", e);
    }
  };

  const toggleMilestone = async (goalId: number, msId: number, done: boolean) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id !== goalId
          ? g
          : {
              ...g,
              milestones: g.milestones.map((m) =>
                m.id === msId ? { ...m, completed_at: done ? new Date().toISOString() : null } : m
              ),
            }
      )
    );
    try {
      const res = await fetch("/paola/api/milestones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msId, done }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch (e) {
      console.error("Fehler beim Abhaken des Meilensteins:", e);
      // bei Fehler zurückrollen
      setGoals((prev) =>
        prev.map((g) =>
          g.id !== goalId
            ? g
            : {
                ...g,
                milestones: g.milestones.map((m) =>
                  m.id === msId ? { ...m, completed_at: done ? null : m.completed_at } : m
                ),
              }
        )
      );
    }
  };

  const updateMilestoneTitle = (goalId: number, msId: number, value: string) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id !== goalId
          ? g
          : { ...g, milestones: g.milestones.map((m) => (m.id === msId ? { ...m, title: value } : m)) }
      )
    );
  };

  const saveMilestoneTitle = async (msId: number, title: string) => {
    try {
      await fetch("/paola/api/milestones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msId, title }),
      });
    } catch (e) {
      console.error("Fehler beim Speichern des Meilensteins:", e);
    }
  };

  const removeMilestone = async (goalId: number, msId: number) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, milestones: g.milestones.filter((m) => m.id !== msId) } : g))
    );
    try {
      await fetch("/paola/api/milestones", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msId }),
      });
    } catch (e) {
      console.error("Fehler beim Löschen des Meilensteins:", e);
    }
  };

  // Reihenfolge der Ziele
  const persistOrder = async (ordered: Goal[]) => {
    try {
      await fetch("/paola/api/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: ordered.map((g) => g.id) }),
      });
    } catch (e) {
      console.error("Fehler beim Speichern der Reihenfolge:", e);
    }
  };

  const handleDragStart = (index: number, id: number) => {
    dragIndex.current = index;
    setDraggingId(id);
  };

  const handleDragEnter = (index: number) => {
    const from = dragIndex.current;
    if (from === null || from === index) return;
    setGoals((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(index, 0, moved);
      return next;
    });
    dragIndex.current = index;
  };

  const handleDragEnd = () => {
    dragIndex.current = null;
    setDraggingId(null);
    setDragHandleId(null);
    setGoals((prev) => {
      persistOrder(prev);
      return prev;
    });
  };

  // Fertige Ziele rutschen ans rechte Ende, die Reihenfolge der offenen bleibt
  const displayGoals = [...goals].sort((a, b) => Number(isDone(a)) - Number(isDone(b)));

  // Ein Fortschrittsbalken je Kurs, damit mehrere Kurse getrennt sichtbar sind
  const courseProgress = courses
    .map((c) => {
      const own = goals.filter((g) => g.course_id === c.id);
      const total = own.reduce((sum, g) => sum + g.milestones.length, 0);
      const done = own.reduce((sum, g) => sum + g.milestones.filter((m) => m.completed_at).length, 0);
      return { id: c.id, title: c.title, total, done };
    })
    .filter((c) => c.total > 0);

  return (
    <Card className="my-4">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="text-2xl">{t.goalsTitle}</CardTitle>
          <CardDescription>{t.goalsDesc}</CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => setShowGenerator(true)}
            aria-label={t.goalGenerate}
            title={t.goalGenerate}
          >
            <Sparkles />
          </Button>
          <Button type="button" size="icon" onClick={addGoal} aria-label={t.goalAdd} title={t.goalAdd}>
            <Plus />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-gray-500 italic">{t.loadingDashboard}</p>
        ) : goals.length === 0 ? (
          <p className="text-sm text-gray-500 italic">{t.goalsEmpty}</p>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)]">
            {courseProgress.length > 0 && (
              <div className="mb-4 flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase text-gray-500">{t.goalsByCourse}</p>
                {courseProgress.map((c) => (
                  <div key={c.id} className="flex items-center gap-3">
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium",
                        courseColor(c.id).tag
                      )}
                    >
                      {c.title}
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={cn("h-full rounded-full transition-all duration-300", courseColor(c.id).bar)}
                        style={{ width: `${(c.done / c.total) * 100}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs text-gray-500">
                      {t.goalsProgress.replace(/\{done\}/g, String(c.done)).replace(/\{total\}/g, String(c.total))}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-stretch gap-4 overflow-x-auto pb-3 px-1 snap-x">
              {displayGoals.map((g, index) => {
                const isDragging = draggingId === g.id;
                const total = g.milestones.length;
                const done = g.milestones.filter((m) => m.completed_at).length;
                const pct = total > 0 ? (done / total) * 100 : 0;
                const allDone = isDone(g);
                const overdue = isOverdue(g);

                return (
                  <div
                    key={g.id}
                    draggable={dragHandleId === g.id}
                    onDragStart={() => handleDragStart(index, g.id)}
                    onDragEnter={() => handleDragEnter(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      "group relative flex w-72 shrink-0 snap-start flex-col rounded-lg border bg-white p-3 shadow-sm transition-shadow hover:shadow-md",
                      allDone && "border-green-300 bg-green-50/40",
                      isDragging && "opacity-50 ring-2 ring-primary"
                    )}
                  >
                    {/* Header: Greifer, Titel des Ziels, Löschen */}
                    <div className="flex items-start gap-2">
                      <GripVertical
                        onMouseDown={() => setDragHandleId(g.id)}
                        onMouseUp={() => setDragHandleId(null)}
                        className="mt-2 h-4 w-4 shrink-0 cursor-grab text-gray-300 hover:text-gray-400 active:cursor-grabbing"
                      />
                      <Input
                        value={g.title}
                        onChange={(e) => updateGoalField(g.id, "title", e.target.value)}
                        onBlur={() => saveGoal(g)}
                        placeholder={t.goalTitlePlaceholder}
                        className="flex-1 border-transparent bg-transparent px-1 font-semibold shadow-none hover:border-input focus-visible:border-input"
                      />
                      <button
                        type="button"
                        onClick={() => removeGoal(g.id)}
                        aria-label={t.goalDelete}
                        title={t.goalDelete}
                        className="mt-1 shrink-0 rounded p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-red-600 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Beschreibung des Ziels */}
                    <textarea
                      value={g.description}
                      onChange={(e) => updateGoalField(g.id, "description", e.target.value)}
                      onBlur={() => saveGoal(g)}
                      placeholder={t.goalDescPlaceholder}
                      rows={2}
                      className="mt-1 ml-6 w-[calc(100%-1.5rem)] resize-none rounded-md border border-transparent bg-transparent px-1 py-1 text-sm text-gray-600 placeholder:text-muted-foreground hover:border-input focus-visible:border-input focus-visible:outline-none"
                    />

                    {/* Optionaler Kurs-Tag */}
                    {courses.length > 0 && (
                      <div className="mt-2 ml-6">
                        <select
                          value={g.course_id ?? ""}
                          onChange={(e) => saveCourse(g.id, e.target.value)}
                          aria-label={t.goalCourseTag}
                          title={t.goalCourseTag}
                          className={cn(
                            "cursor-pointer rounded-full border px-2 py-0.5 text-xs font-medium",
                            courseColor(g.course_id).tag
                          )}
                        >
                          <option value="">{t.goalCourseNone}</option>
                          {courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Optionales Fälligkeitsdatum */}
                    <div className="mt-2 ml-6 flex items-center gap-2">
                      <CalendarClock className={cn("h-4 w-4 shrink-0", overdue ? "text-red-600" : "text-gray-400")} />
                      <input
                        type="date"
                        value={g.due_date ?? ""}
                        onChange={(e) => saveDueDate(g.id, e.target.value)}
                        aria-label={t.goalDueDate}
                        title={t.goalDueDate}
                        className={cn(
                          "h-7 rounded-md border border-transparent bg-transparent px-1 text-sm hover:border-input focus-visible:border-input focus-visible:outline-none",
                          overdue ? "text-red-600" : "text-gray-600"
                        )}
                      />
                      {overdue && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          {t.goalOverdue}
                        </span>
                      )}
                      {g.due_date && (
                        <button
                          type="button"
                          onClick={() => saveDueDate(g.id, "")}
                          aria-label={t.goalDueDateClear}
                          title={t.goalDueDateClear}
                          className="shrink-0 rounded p-0.5 text-gray-300 transition-colors hover:text-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Fortschritt */}
                    <div className="mt-2 ml-6">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            g.course_id ? courseColor(g.course_id).bar : "bg-green-600"
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {t.goalsProgress.replace(/\{done\}/g, String(done)).replace(/\{total\}/g, String(total))}
                      </p>
                    </div>

                    {/* Meilensteine */}
                    <ul className="mt-2 ml-6 flex flex-col gap-0.5">
                      {g.milestones.map((m) => {
                        const milestoneDone = !!m.completed_at;
                        return (
                          <li key={m.id} className="group/sub flex items-center gap-2 rounded px-1 hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={milestoneDone}
                              onChange={(e) => toggleMilestone(g.id, m.id, e.target.checked)}
                              className="h-4 w-4 shrink-0 cursor-pointer accent-green-600"
                              title={milestoneDone ? t.milestoneUncheck : t.milestoneCheck}
                            />
                            <input
                              value={m.title}
                              onChange={(e) => updateMilestoneTitle(g.id, m.id, e.target.value)}
                              onBlur={(e) => saveMilestoneTitle(m.id, e.target.value)}
                              className={cn(
                                "flex-1 border-none bg-transparent px-0 py-1 text-sm focus:outline-none focus:ring-0",
                                milestoneDone ? "text-gray-400 line-through" : "text-gray-800"
                              )}
                            />
                            <button
                              type="button"
                              onClick={() => removeMilestone(g.id, m.id)}
                              aria-label={t.milestoneDelete}
                              title={t.milestoneDelete}
                              className="shrink-0 rounded p-1 text-gray-300 opacity-0 transition-opacity hover:text-red-600 group-hover/sub:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        );
                      })}
                      {g.milestones.length === 0 && (
                        <li className="px-1 py-1 text-xs italic text-gray-400">{t.goalNoMilestones}</li>
                      )}
                    </ul>

                    {/* Meilenstein hinzufügen */}
                    <div className="mt-2 ml-6 flex items-center gap-2">
                      <Input
                        value={newMilestone[g.id] ?? ""}
                        onChange={(e) => setNewMilestone((prev) => ({ ...prev, [g.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addMilestone(g.id);
                          }
                        }}
                        placeholder={t.milestonePlaceholder}
                        className="h-8 flex-1 text-sm"
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 shrink-0"
                        onClick={() => addMilestone(g.id)}
                        aria-label={t.milestoneAdd}
                        title={t.milestoneAdd}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>

      {showGenerator && (
        <GoalGeneratorDialog
          onClose={() => setShowGenerator(false)}
          onCreated={(goal) => setGoals((prev) => [...prev, goal])}
        />
      )}
    </Card>
  );
}
