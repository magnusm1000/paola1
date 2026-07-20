"use client";

import React, { useState, useEffect, useRef } from "react";
import { Plus, Trash2, GripVertical, CalendarClock, X, HelpCircle, Tag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "../utils/utils";
import { useTranslation } from "../hooks/useTranslation";
import { GoalWizard } from "./goal-wizard";
import { normalizeTag, pickTagColor, tagChipStyle } from "../utils/tags";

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
  tag?: string | null;
  tag_color?: string | null;
  position?: number;
  due_date?: string | null;
  created_at?: string;
  milestones: Milestone[];
};

// Ziel erledigt, wenn es Meilensteine gibt und alle abgehakt sind
function isCompleted(g: Goal): boolean {
  return g.milestones.length > 0 && g.milestones.every((ms) => ms.completed_at);
}

// Ein Ziel ist überfällig, wenn ein Datum gesetzt ist das in der Vergangenheit liegt und wo noch nicht alle Meilensteine erledigt sind
function isOverdue(g: Goal): boolean {
  if (!g.due_date) return false;
  if (isCompleted(g)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(g.due_date) < today;
}

export function GoalsCard() {
  const { t } = useTranslation();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  // Text der Eingabefelder zum Hinzufügen neuer Meilensteine (pro Ziel)
  const [newMilestone, setNewMilestone] = useState<Record<number, string>>({});

  // popup der beim Anlegen eines Ziels mit Meilensteinen hilft
  const [wizardOpen, setWizardOpen] = useState(false);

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

  const updateGoalField = (id: number, field: "title" | "description" | "due_date" | "tag", value: string) => {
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
          tag: g.tag || null,
          tag_color: g.tag_color || null,
        }),
      });
    } catch (e) {
      console.error("Fehler beim Speichern des Ziels:", e);
    }
  };

  // Tag (Kurs oder Thema) direkt beim Verlassen des Feldes speichern. Der Tag
  // wird klein geschrieben, die Farbe kommt vom gleichen Tag anderer Ziele
  // oder ist die nächste freie Palettenfarbe.
  const saveTag = (id: number, value: string) => {
    const tag = normalizeTag(value);
    const color = tag ? pickTagColor(tag, goals) : null;
    const updated = goals.map((g) => (g.id === id ? { ...g, tag: tag || null, tag_color: color } : g));
    setGoals(updated);
    const g = updated.find((x) => x.id === id);
    if (g) saveGoal(g);
  };

  // Datum direkt beim ändern speichern
  const saveDueDate = (id: number, value: string) => {
    const updated = goals.map((g) => (g.id === id ? { ...g, due_date: value || null } : g));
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
      const res = await fetch("/paola/api/goal-milestones", {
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
              milestones: g.milestones.map((ms) =>
                ms.id === msId ? { ...ms, completed_at: done ? new Date().toISOString() : null } : ms
              ),
            }
      )
    );
    try {
      const res = await fetch("/paola/api/goal-milestones", {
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
                milestones: g.milestones.map((ms) =>
                  ms.id === msId ? { ...ms, completed_at: done ? null : ms.completed_at } : ms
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
          : { ...g, milestones: g.milestones.map((ms) => (ms.id === msId ? { ...ms, title: value } : ms)) }
      )
    );
  };

  const saveMilestoneTitle = async (msId: number, title: string) => {
    try {
      await fetch("/paola/api/goal-milestones", {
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
      prev.map((g) => (g.id === goalId ? { ...g, milestones: g.milestones.filter((ms) => ms.id !== msId) } : g))
    );
    try {
      await fetch("/paola/api/goal-milestones", {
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

  // Erledigte Ziele nach rechts damit die offenen im Fokus stehen
  const orderedGoals = [...goals].sort((a, b) => Number(isCompleted(a)) - Number(isCompleted(b)));

  return (
    <Card className="my-4">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-2xl">{t.goalsTitle}</CardTitle>
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              aria-label={t.goalWizardOpen}
              title={t.goalWizardOpen}
              className="rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-green-700"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
          </div>
          <CardDescription>{t.goalsDesc}</CardDescription>
        </div>
        <Button type="button" size="icon" onClick={addGoal} aria-label={t.goalAdd} title={t.goalAdd}>
          <Plus />
        </Button>
      </CardHeader>
      {wizardOpen && (
        <GoalWizard
          onClose={() => setWizardOpen(false)}
          onCreated={(goal) => setGoals((prev) => [...prev, goal])}
          existingGoals={goals}
        />
      )}
      <CardContent>
        {loading ? (
          <p className="text-sm text-gray-500 italic">{t.loadingDashboard}</p>
        ) : goals.length === 0 ? (
          <p className="text-sm text-gray-500 italic">{t.goalsEmpty}</p>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)]">
            <div className="flex items-stretch gap-4 overflow-x-auto pb-3 px-1 snap-x">
              {orderedGoals.map((g) => {
                // Index in der echten (gespeicherten) Reihenfolge, damit Drag-and-drop weiter passt
                const index = goals.indexOf(g);
                const isDragging = draggingId === g.id;
                const total = g.milestones.length;
                const done = g.milestones.filter((ms) => ms.completed_at).length;
                const pct = total > 0 ? (done / total) * 100 : 0;
                const allDone = isCompleted(g);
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
                      "group relative flex w-72 shrink-0 snap-start flex-col rounded-lg border bg-white p-3 shadow-sm transition-all hover:shadow-md",
                      allDone && "border-green-300 bg-green-50/40 opacity-60 hover:opacity-100 focus-within:opacity-100",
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

                    {/* Tag: Kurs oder Thema, farbig zum Unterscheiden */}
                    <div className="mt-1 ml-6 flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                      <input
                        value={g.tag ?? ""}
                        onChange={(e) => updateGoalField(g.id, "tag", e.target.value)}
                        onBlur={(e) => saveTag(g.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                        }}
                        placeholder={t.goalTagPlaceholder}
                        aria-label={t.goalTag}
                        title={t.goalTag}
                        style={g.tag && g.tag_color ? tagChipStyle(g.tag_color) : undefined}
                        className={cn(
                          "h-6 w-32 rounded-full px-2 text-xs lowercase focus-visible:outline-none",
                          g.tag && g.tag_color
                            ? "font-medium"
                            : "border border-transparent bg-transparent text-gray-500 hover:border-input focus-visible:border-input"
                        )}
                      />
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
                          className="h-full rounded-full bg-green-600 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {t.goalsProgress.replace(/\{done\}/g, String(done)).replace(/\{total\}/g, String(total))}
                      </p>
                    </div>

                    {/* Meilensteine */}
                    <ul className="mt-2 ml-6 flex flex-col gap-0.5">
                      {g.milestones.map((ms) => {
                        const isDone = !!ms.completed_at;
                        return (
                          <li key={ms.id} className="group/sub flex items-center gap-2 rounded px-1 hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={(e) => toggleMilestone(g.id, ms.id, e.target.checked)}
                              className="h-4 w-4 shrink-0 cursor-pointer accent-green-600"
                              title={isDone ? t.milestoneUncheck : t.milestoneCheck}
                            />
                            <input
                              value={ms.title}
                              onChange={(e) => updateMilestoneTitle(g.id, ms.id, e.target.value)}
                              onBlur={(e) => saveMilestoneTitle(ms.id, e.target.value)}
                              className={cn(
                                "flex-1 border-none bg-transparent px-0 py-1 text-sm focus:outline-none focus:ring-0",
                                isDone ? "text-gray-400 line-through" : "text-gray-800"
                              )}
                            />
                            <button
                              type="button"
                              onClick={() => removeMilestone(g.id, ms.id)}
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
    </Card>
  );
}
