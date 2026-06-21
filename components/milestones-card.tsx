"use client";

import React, { useState, useEffect, useRef } from "react";
import { Plus, Trash2, Save, Pencil, Check, GripVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "../utils/utils";
import { useTranslation } from "../hooks/useTranslation";

type Milestone = {
  id: number;
  title: string;
  description: string;
  position?: number;
  completed_at?: string | null;
  created_at?: string;
};

type SaveState = "idle" | "dirty" | "saving" | "saved";

export function MilestonesCard() {
  const { t } = useTranslation();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Index des aktuell gezogenen Elements
  const dragIndex = useRef<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/paola/api/milestones");
        if (!res.ok) {
          setMilestones([]);
          return;
        }
        const data = await res.json();
        setMilestones(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Fehler beim Laden der Milestones:", e);
        setMilestones([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const addMilestone = async () => {
    try {
      const res = await fetch("/paola/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", description: "" }),
      });
      if (!res.ok) return;
      const newMilestone: Milestone = await res.json();
      setMilestones((prev) => [...prev, newMilestone]);
      setSaveStates((prev) => ({ ...prev, [newMilestone.id]: "idle" }));
      // Neuen Meilenstein direkt zum Bearbeiten öffnen
      setEditingId(newMilestone.id);
    } catch (e) {
      console.error("Fehler beim Erstellen des Milestones:", e);
    }
  };

  const updateMilestone = (id: number, field: "title" | "description", value: string) => {
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
    setSaveStates((prev) => ({ ...prev, [id]: "dirty" }));
  };

  const saveMilestone = async (m: Milestone) => {
    setSaveStates((prev) => ({ ...prev, [m.id]: "saving" }));
    try {
      const res = await fetch("/paola/api/milestones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: m.id, title: m.title, description: m.description }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSaveStates((prev) => ({ ...prev, [m.id]: "saved" }));
    } catch (e) {
      console.error("Fehler beim Speichern des Milestones:", e);
      setSaveStates((prev) => ({ ...prev, [m.id]: "dirty" }));
    }
  };

  const removeMilestone = async (id: number) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    setSaveStates((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (editingId === id) setEditingId(null);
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

  // Reihenfolge nach Drag-and-drop persistieren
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
    // aktuellen State persistieren
    setMilestones((prev) => {
      persistOrder(prev);
      return prev;
    });
  };

  const saveLabel = (state: SaveState) => {
    if (state === "saving") return t.milestoneSaving;
    if (state === "saved") return t.milestoneSaved;
    return t.milestoneSave;
  };

  const finishEditing = (m: Milestone) => {
    if ((saveStates[m.id] ?? "idle") === "dirty") {
      saveMilestone(m);
    }
    setEditingId(null);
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
            <div className="flex items-start gap-4 overflow-x-auto pb-3 px-1 snap-x">
              {milestones.map((m, index) => {
                const state = saveStates[m.id] ?? "idle";
                const isEditing = editingId === m.id;
                const isDragging = draggingId === m.id;

                if (isEditing) {
                  return (
                    <div
                      key={m.id}
                      className="group relative flex w-64 shrink-0 snap-start flex-col gap-2 rounded-lg border bg-white p-3 shadow-sm"
                    >
                      <div className="flex items-start gap-2">
                        <Input
                          value={m.title}
                          onChange={(e) => updateMilestone(m.id, "title", e.target.value)}
                          placeholder={t.milestoneTitlePlaceholder}
                          className="font-semibold"
                          autoFocus
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMilestone(m.id)}
                          aria-label={t.milestoneDelete}
                          title={t.milestoneDelete}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                      <textarea
                        value={m.description}
                        onChange={(e) => updateMilestone(m.id, "description", e.target.value)}
                        placeholder={t.milestoneDescPlaceholder}
                        rows={3}
                        className="flex w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant={state === "dirty" ? "default" : "outline"}
                          onClick={() => saveMilestone(m)}
                          disabled={state !== "dirty"}
                        >
                          <Save className="mr-2 h-4 w-4" />
                          {saveLabel(state)}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => finishEditing(m)}
                          aria-label={t.milestoneDone}
                          title={t.milestoneDone}
                        >
                          <Check className="mr-2 h-4 w-4" />
                          {t.milestoneDone}
                        </Button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={m.id}
                    draggable
                    onDragStart={() => handleDragStart(index, m.id)}
                    onDragEnter={() => handleDragEnter(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      "group relative flex w-56 shrink-0 cursor-grab snap-start flex-col rounded-lg border bg-white p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing",
                      isDragging && "opacity-50 ring-2 ring-primary"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 group-hover:text-gray-400" />
                      <span className="flex-1 font-semibold leading-snug line-clamp-2">
                        {m.title?.trim() || t.milestoneUntitled}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingId(m.id)}
                        aria-label={t.milestoneEdit}
                        title={t.milestoneEdit}
                        className="shrink-0 rounded p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-gray-700 group-hover:opacity-100"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>
                    {/* Beschreibung erst beim Hovern ausklappen */}
                    <div className="max-h-0 overflow-hidden opacity-0 transition-all duration-200 ease-out group-hover:mt-2 group-hover:max-h-40 group-hover:opacity-100">
                      <p className="text-sm text-gray-600">
                        {m.description?.trim() || (
                          <span className="italic text-gray-400">{t.milestoneNoDescription}</span>
                        )}
                      </p>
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
