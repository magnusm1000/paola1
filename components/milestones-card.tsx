"use client";

import React, { useState, useEffect, useRef } from "react";
import { Plus, Trash2, GripVertical, CalendarClock, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "../utils/utils";
import { useTranslation } from "../hooks/useTranslation";

type Subtopic = {
  id: number;
  milestone_id: number;
  title: string;
  position?: number;
  completed_at?: string | null;
  created_at?: string;
};

type Milestone = {
  id: number;
  title: string;
  description: string;
  position?: number;
  due_date?: string | null;
  created_at?: string;
  subtopics: Subtopic[];
};

// Ein Hauptthema ist überfällig, wenn ein Datum gesetzt ist das in der Vergangenheit liegt und wo noch nicht alle Unterpunkte erledigt sind
function isOverdue(m: Milestone): boolean {
  if (!m.due_date) return false;
  const allDone = m.subtopics.length > 0 && m.subtopics.every((s) => s.completed_at);
  if (allDone) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(m.due_date) < today;
}

export function MilestonesCard() {
  const { t } = useTranslation();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  // Text der Eingabefelder zum Hinzufügen neuer Unterpunkte (pro Hauptthema)
  const [newSubtopic, setNewSubtopic] = useState<Record<number, string>>({});

  // Drag-and-drop der Hauptthemen-Karten
  const dragIndex = useRef<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragHandleId, setDragHandleId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/paola/api/milestones");
        if (!res.ok) {
          setMilestones([]);
          return;
        }
        const data = await res.json();
        const normalized: Milestone[] = (Array.isArray(data) ? data : []).map((m: any) => ({
          ...m,
          subtopics: Array.isArray(m.subtopics) ? m.subtopics : [],
        }));
        setMilestones(normalized);
      } catch (e) {
        console.error("Fehler beim Laden der Milestones:", e);
        setMilestones([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Hauptthemen
  const addMilestone = async () => {
    try {
      const res = await fetch("/paola/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", description: "" }),
      });
      if (!res.ok) return;
      const newMilestone: Milestone = await res.json();
      setMilestones((prev) => [...prev, { ...newMilestone, subtopics: newMilestone.subtopics ?? [] }]);
    } catch (e) {
      console.error("Fehler beim Erstellen des Milestones:", e);
    }
  };

  const updateMilestoneField = (id: number, field: "title" | "description" | "due_date", value: string) => {
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  };

  const saveMilestone = async (m: Milestone) => {
    try {
      await fetch("/paola/api/milestones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: m.id,
          title: m.title,
          description: m.description,
          due_date: m.due_date || null,
        }),
      });
    } catch (e) {
      console.error("Fehler beim Speichern des Milestones:", e);
    }
  };

  // Datum direkt beim ändern speichern
  const saveDueDate = (id: number, value: string) => {
    const updated = milestones.map((m) => (m.id === id ? { ...m, due_date: value || null } : m));
    setMilestones(updated);
    const m = updated.find((x) => x.id === id);
    if (m) saveMilestone(m);
  };

  const removeMilestone = async (id: number) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    try {
      await fetch("/paola/api/milestones", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (e) {
      console.error("Fehler beim Löschen des Milestones:", e);
    }
  };

  // Unterpunkte

  const addSubtopic = async (milestoneId: number) => {
    const title = (newSubtopic[milestoneId] ?? "").trim();
    if (!title) return;
    setNewSubtopic((prev) => ({ ...prev, [milestoneId]: "" }));
    try {
      const res = await fetch("/paola/api/milestone-subtopics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestone_id: milestoneId, title }),
      });
      if (!res.ok) return;
      const created: Subtopic = await res.json();
      setMilestones((prev) =>
        prev.map((m) => (m.id === milestoneId ? { ...m, subtopics: [...m.subtopics, created] } : m))
      );
    } catch (e) {
      console.error("Fehler beim Erstellen des Unterpunkts:", e);
    }
  };

  const toggleSubtopic = async (milestoneId: number, subId: number, done: boolean) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id !== milestoneId
          ? m
          : {
              ...m,
              subtopics: m.subtopics.map((s) =>
                s.id === subId ? { ...s, completed_at: done ? new Date().toISOString() : null } : s
              ),
            }
      )
    );
    try {
      const res = await fetch("/paola/api/milestone-subtopics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: subId, done }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch (e) {
      console.error("Fehler beim Abhaken des Unterpunkts:", e);
      // bei Fehler zurückrollen
      setMilestones((prev) =>
        prev.map((m) =>
          m.id !== milestoneId
            ? m
            : {
                ...m,
                subtopics: m.subtopics.map((s) =>
                  s.id === subId ? { ...s, completed_at: done ? null : s.completed_at } : s
                ),
              }
        )
      );
    }
  };

  const updateSubtopicTitle = (milestoneId: number, subId: number, value: string) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id !== milestoneId
          ? m
          : { ...m, subtopics: m.subtopics.map((s) => (s.id === subId ? { ...s, title: value } : s)) }
      )
    );
  };

  const saveSubtopicTitle = async (subId: number, title: string) => {
    try {
      await fetch("/paola/api/milestone-subtopics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: subId, title }),
      });
    } catch (e) {
      console.error("Fehler beim Speichern des Unterpunkts:", e);
    }
  };

  const removeSubtopic = async (milestoneId: number, subId: number) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === milestoneId ? { ...m, subtopics: m.subtopics.filter((s) => s.id !== subId) } : m))
    );
    try {
      await fetch("/paola/api/milestone-subtopics", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: subId }),
      });
    } catch (e) {
      console.error("Fehler beim Löschen des Unterpunkts:", e);
    }
  };

  // Reihenfolge der Hauptthemen
  const persistOrder = async (ordered: Milestone[]) => {
    try {
      await fetch("/paola/api/milestones", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: ordered.map((m) => m.id) }),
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
    setMilestones((prev) => {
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
    setMilestones((prev) => {
      persistOrder(prev);
      return prev;
    });
  };

  return (
    <Card className="my-4">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="text-2xl">{t.milestonesTitle}</CardTitle>
          <CardDescription>{t.milestonesDesc}</CardDescription>
        </div>
        <Button type="button" size="icon" onClick={addMilestone} aria-label={t.milestoneAdd} title={t.milestoneAdd}>
          <Plus />
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-gray-500 italic">{t.loadingDashboard}</p>
        ) : milestones.length === 0 ? (
          <p className="text-sm text-gray-500 italic">{t.milestonesEmpty}</p>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)]">
            <div className="flex items-stretch gap-4 overflow-x-auto pb-3 px-1 snap-x">
              {milestones.map((m, index) => {
                const isDragging = draggingId === m.id;
                const total = m.subtopics.length;
                const done = m.subtopics.filter((s) => s.completed_at).length;
                const pct = total > 0 ? (done / total) * 100 : 0;
                const allDone = total > 0 && done === total;
                const overdue = isOverdue(m);

                return (
                  <div
                    key={m.id}
                    draggable={dragHandleId === m.id}
                    onDragStart={() => handleDragStart(index, m.id)}
                    onDragEnter={() => handleDragEnter(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      "group relative flex w-72 shrink-0 snap-start flex-col rounded-lg border bg-white p-3 shadow-sm transition-shadow hover:shadow-md",
                      allDone && "border-green-300 bg-green-50/40",
                      isDragging && "opacity-50 ring-2 ring-primary"
                    )}
                  >
                    {/* Header: Greifer, Titel des Hauptthemas, Löschen */}
                    <div className="flex items-start gap-2">
                      <GripVertical
                        onMouseDown={() => setDragHandleId(m.id)}
                        onMouseUp={() => setDragHandleId(null)}
                        className="mt-2 h-4 w-4 shrink-0 cursor-grab text-gray-300 hover:text-gray-400 active:cursor-grabbing"
                      />
                      <Input
                        value={m.title}
                        onChange={(e) => updateMilestoneField(m.id, "title", e.target.value)}
                        onBlur={() => saveMilestone(m)}
                        placeholder={t.milestoneTitlePlaceholder}
                        className="flex-1 border-transparent bg-transparent px-1 font-semibold shadow-none hover:border-input focus-visible:border-input"
                      />
                      <button
                        type="button"
                        onClick={() => removeMilestone(m.id)}
                        aria-label={t.milestoneDelete}
                        title={t.milestoneDelete}
                        className="mt-1 shrink-0 rounded p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-red-600 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Beschreibung des Hauptthemas */}
                    <textarea
                      value={m.description}
                      onChange={(e) => updateMilestoneField(m.id, "description", e.target.value)}
                      onBlur={() => saveMilestone(m)}
                      placeholder={t.milestoneDescPlaceholder}
                      rows={2}
                      className="mt-1 ml-6 w-[calc(100%-1.5rem)] resize-none rounded-md border border-transparent bg-transparent px-1 py-1 text-sm text-gray-600 placeholder:text-muted-foreground hover:border-input focus-visible:border-input focus-visible:outline-none"
                    />

                    {/* Optionales Fälligkeitsdatum */}
                    <div className="mt-2 ml-6 flex items-center gap-2">
                      <CalendarClock className={cn("h-4 w-4 shrink-0", overdue ? "text-red-600" : "text-gray-400")} />
                      <input
                        type="date"
                        value={m.due_date ?? ""}
                        onChange={(e) => saveDueDate(m.id, e.target.value)}
                        aria-label={t.milestoneDueDate}
                        title={t.milestoneDueDate}
                        className={cn(
                          "h-7 rounded-md border border-transparent bg-transparent px-1 text-sm hover:border-input focus-visible:border-input focus-visible:outline-none",
                          overdue ? "text-red-600" : "text-gray-600"
                        )}
                      />
                      {overdue && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          {t.milestoneOverdue}
                        </span>
                      )}
                      {m.due_date && (
                        <button
                          type="button"
                          onClick={() => saveDueDate(m.id, "")}
                          aria-label={t.milestoneDueDateClear}
                          title={t.milestoneDueDateClear}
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
                        {t.milestonesProgress.replace(/\{done\}/g, String(done)).replace(/\{total\}/g, String(total))}
                      </p>
                    </div>

                    {/* Unterpunkte */}
                    <ul className="mt-2 ml-6 flex flex-col gap-0.5">
                      {m.subtopics.map((s) => {
                        const isDone = !!s.completed_at;
                        return (
                          <li key={s.id} className="group/sub flex items-center gap-2 rounded px-1 hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={(e) => toggleSubtopic(m.id, s.id, e.target.checked)}
                              className="h-4 w-4 shrink-0 cursor-pointer accent-green-600"
                              title={isDone ? t.milestoneUncheck : t.milestoneCheck}
                            />
                            <input
                              value={s.title}
                              onChange={(e) => updateSubtopicTitle(m.id, s.id, e.target.value)}
                              onBlur={(e) => saveSubtopicTitle(s.id, e.target.value)}
                              className={cn(
                                "flex-1 border-none bg-transparent px-0 py-1 text-sm focus:outline-none focus:ring-0",
                                isDone ? "text-gray-400 line-through" : "text-gray-800"
                              )}
                            />
                            <button
                              type="button"
                              onClick={() => removeSubtopic(m.id, s.id)}
                              aria-label={t.milestoneSubtopicDelete}
                              title={t.milestoneSubtopicDelete}
                              className="shrink-0 rounded p-1 text-gray-300 opacity-0 transition-opacity hover:text-red-600 group-hover/sub:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        );
                      })}
                      {m.subtopics.length === 0 && (
                        <li className="px-1 py-1 text-xs italic text-gray-400">{t.milestoneNoSubtopics}</li>
                      )}
                    </ul>

                    {/* Unterpunkt hinzufügen */}
                    <div className="mt-2 ml-6 flex items-center gap-2">
                      <Input
                        value={newSubtopic[m.id] ?? ""}
                        onChange={(e) => setNewSubtopic((prev) => ({ ...prev, [m.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addSubtopic(m.id);
                          }
                        }}
                        placeholder={t.milestoneSubtopicPlaceholder}
                        className="h-8 flex-1 text-sm"
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 shrink-0"
                        onClick={() => addSubtopic(m.id)}
                        aria-label={t.milestoneSubtopicAdd}
                        title={t.milestoneSubtopicAdd}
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
