import Head from "next/head";
import { useEffect, useMemo, useRef, useState } from "react";
import { Target, CheckCircle2, GripVertical, Plus, Trash2, CalendarClock, X, Tag } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { cn } from "../../utils/utils";
import { normalizeTag, pickTagColor, tagChipStyle } from "../../utils/tags";

interface MilestoneEntry {
  id: number;
  goal_id: number;
  title: string;
  position: number;
  completed_at: string | null;
  created_at: string;
}

interface GoalEntry {
  id: number;
  title: string;
  description: string;
  tag: string | null;
  tag_color: string | null;
  position: number;
  due_date: string | null;
  created_at: string;
  milestones: MilestoneEntry[];
}

// Ein Ziel ist überfällig, wenn ein Datum gesetzt ist, das in der
// Vergangenheit liegt und noch nicht alle Meilensteine erledigt sind.
function isOverdue(g: GoalEntry): boolean {
  if (!g.due_date) return false;
  const allDone = g.milestones.length > 0 && g.milestones.every((ms) => ms.completed_at);
  if (allDone) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(g.due_date) < today;
}

export default function GoalsOverview() {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const { t } = useTranslation();
  const [goals, setGoals] = useState<GoalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  // Text der Eingabefelder zum Hinzufügen neuer Meilensteine (pro Ziel)
  const [newMilestone, setNewMilestone] = useState<Record<number, string>>({});

  // Drag-and-drop der Ziele
  const dragIndex = useRef<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragHandleId, setDragHandleId] = useState<number | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await fetch(`${rootURL}/paola/api/goals`);
      if (!response.ok) throw new Error("Failed to fetch goals");
      const data = await response.json();
      const normalized: GoalEntry[] = (Array.isArray(data) ? data : []).map((g: any) => ({
        ...g,
        milestones: Array.isArray(g.milestones) ? g.milestones : [],
      }));
      setGoals(normalized);
    } catch (err) {
      console.error("Error loading goals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasMounted) fetchGoals();
  }, [hasMounted]);

  // Ziele

  const addGoal = async () => {
    try {
      const res = await fetch(`${rootURL}/paola/api/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", description: "" }),
      });
      if (!res.ok) return;
      const created: any = await res.json();
      setGoals((prev) => [...prev, { ...created, milestones: created.milestones ?? [] }]);
    } catch (e) {
      console.error("Fehler beim Erstellen des Ziels:", e);
    }
  };

  const updateGoalField = (id: number, field: "title" | "description" | "due_date" | "tag", value: string) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, [field]: value } : g)));
  };

  const saveGoal = async (g: GoalEntry) => {
    try {
      await fetch(`${rootURL}/paola/api/goals`, {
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

  // Tag (Kurs oder Thema) beim Verlassen des Feldes speichern, immer klein
  // geschrieben und mit der Farbe des gleichen Tags aus anderen Zielen.
  const saveTag = (id: number, value: string) => {
    const tag = normalizeTag(value);
    const color = tag ? pickTagColor(tag, goals) : null;
    const updated = goals.map((g) => (g.id === id ? { ...g, tag: tag || null, tag_color: color } : g));
    setGoals(updated);
    const g = updated.find((x) => x.id === id);
    if (g) saveGoal(g);
  };

  // Datum direkt beim Ändern speichern
  const saveDueDate = (id: number, value: string) => {
    const updated = goals.map((g) => (g.id === id ? { ...g, due_date: value || null } : g));
    setGoals(updated);
    const g = updated.find((x) => x.id === id);
    if (g) saveGoal(g);
  };

  const removeGoal = async (id: number) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    try {
      await fetch(`${rootURL}/paola/api/goals`, {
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
      const res = await fetch(`${rootURL}/paola/api/goal-milestones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal_id: goalId, title }),
      });
      if (!res.ok) return;
      const created: MilestoneEntry = await res.json();
      setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, milestones: [...g.milestones, created] } : g)));
    } catch (e) {
      console.error("Fehler beim Erstellen des Meilensteins:", e);
    }
  };

  const toggleMilestone = async (goalId: number, msId: number, done: boolean) => {
    // optimistisch umschalten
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
      const response = await fetch(`${rootURL}/paola/api/goal-milestones`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msId, done }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (err) {
      console.error("Error toggling milestone:", err);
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
      await fetch(`${rootURL}/paola/api/goal-milestones`, {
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
      await fetch(`${rootURL}/paola/api/goal-milestones`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msId }),
      });
    } catch (e) {
      console.error("Fehler beim Löschen des Meilensteins:", e);
    }
  };

  const isGoalDone = (g: GoalEntry) => g.milestones.length > 0 && g.milestones.every((ms) => ms.completed_at);

  const persistOrder = async (ordered: GoalEntry[]) => {
    try {
      await fetch(`${rootURL}/paola/api/goals`, {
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

  const doneCount = useMemo(() => goals.filter((g) => isGoalDone(g)).length, [goals]);
  const total = goals.length;
  const progressPct = total > 0 ? (doneCount / total) * 100 : 0;
  const progressLabel = t.goalsProgress.replace(/\{done\}/g, String(doneCount)).replace(/\{total\}/g, String(total));

  if (!hasMounted) {
    return <div className="min-h-screen flex flex-col items-center justify-center p-4">{t.loading}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center p-4">
      <Head>
        <title>{t.goalsOverviewPageTitle}</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>
      <div className="w-full max-w-5xl mx-auto">
        <div className="flex flex-col gap-6 pt-20">
          <div className="card-content bg-white p-6 shadow-xl rounded-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center flex items-center justify-center gap-2">
              <Target size={24} />
              {t.goalsOverviewTitle}
            </h2>

            {loading ? (
              <p className="text-center text-gray-500">{t.loading}</p>
            ) : (
              <>
                {/* Gesamtfortschritt über die Ziele */}
                {goals.length > 0 && (
                  <div className="mb-6">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-green-600 transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-center text-sm text-gray-500">{progressLabel}</p>
                  </div>
                )}

                {goals.length === 0 && <p className="mb-4 text-center text-gray-500">{t.goalsEmpty}</p>}

                <div className="flex flex-col gap-4">
                  {goals.map((g, index) => {
                    const msTotal = g.milestones.length;
                    const msDone = g.milestones.filter((ms) => ms.completed_at).length;
                    const msPct = msTotal > 0 ? (msDone / msTotal) * 100 : 0;
                    const goalDone = isGoalDone(g);
                    const isDragging = draggingId === g.id;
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
                          "group rounded-lg border p-4",
                          goalDone ? "border-green-300 bg-green-50/40" : "border-gray-200",
                          isDragging && "opacity-50 ring-2 ring-green-600"
                        )}
                      >
                        {/* Ziel */}
                        <div className="flex items-start gap-2">
                          <GripVertical
                            onMouseDown={() => setDragHandleId(g.id)}
                            onMouseUp={() => setDragHandleId(null)}
                            size={18}
                            className="mt-2.5 shrink-0 cursor-grab text-gray-300 hover:text-gray-400 active:cursor-grabbing"
                          />
                          <div className="flex flex-1 flex-col">
                            <div className="flex items-center gap-2">
                              <Input
                                value={g.title}
                                onChange={(e) => updateGoalField(g.id, "title", e.target.value)}
                                onBlur={() => saveGoal(g)}
                                placeholder={t.goalTitlePlaceholder}
                                className="flex-1 border-transparent bg-transparent px-1 text-lg font-semibold shadow-none hover:border-input focus-visible:border-input"
                              />
                              {goalDone && <CheckCircle2 size={18} className="shrink-0 text-green-600" aria-hidden />}
                            </div>
                            {/* Tag: Kurs oder Thema, farbig zum Unterscheiden */}
                            <div className="mt-1 flex items-center gap-2">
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
                                  "h-6 w-40 rounded-full px-2 text-xs lowercase focus-visible:outline-none",
                                  g.tag && g.tag_color
                                    ? "font-medium"
                                    : "border border-transparent bg-transparent text-gray-500 hover:border-input focus-visible:border-input"
                                )}
                              />
                            </div>
                            <textarea
                              value={g.description}
                              onChange={(e) => updateGoalField(g.id, "description", e.target.value)}
                              onBlur={() => saveGoal(g)}
                              placeholder={t.goalDescPlaceholder}
                              rows={1}
                              className="mt-0.5 w-full resize-none rounded-md border border-transparent bg-transparent px-1 py-1 text-sm text-gray-600 placeholder:text-muted-foreground hover:border-input focus-visible:border-input focus-visible:outline-none"
                            />
                            {/* Optionales Fälligkeitsdatum */}
                            <div className="mt-1 flex items-center gap-2">
                              <CalendarClock
                                className={cn("h-4 w-4 shrink-0", overdue ? "text-red-600" : "text-gray-400")}
                              />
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
                          </div>
                          <span className="mt-2 shrink-0 text-sm text-gray-500">
                            {t.goalsProgress.replace(/\{done\}/g, String(msDone)).replace(/\{total\}/g, String(msTotal))}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeGoal(g.id)}
                            aria-label={t.goalDelete}
                            title={t.goalDelete}
                            className="mt-2 shrink-0 rounded p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-red-600 group-hover:opacity-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Fortschritt des Ziels */}
                        <div className="mt-2 ml-6 h-1.5 w-[calc(100%-1.5rem)] overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-green-600 transition-all duration-300"
                            style={{ width: `${msPct}%` }}
                          />
                        </div>

                        {/* Meilensteine */}
                        <ul className="mt-3 ml-6 flex flex-col gap-1">
                          {g.milestones.map((ms) => {
                            const isDone = !!ms.completed_at;
                            return (
                              <li
                                key={ms.id}
                                className="group/sub flex items-center gap-3 rounded-md px-1.5 py-0.5 hover:bg-gray-50"
                              >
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
                            <li className="px-1.5 py-1 text-sm italic text-gray-400">{t.goalNoMilestones}</li>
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

                {/* Neues Ziel hinzufügen */}
                <button
                  type="button"
                  onClick={addGoal}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-3 text-sm font-medium text-gray-500 transition-colors hover:border-green-500 hover:bg-green-50 hover:text-green-700"
                >
                  <Plus className="h-5 w-5" />
                  {t.goalAdd}
                </button>
              </>
            )}

            <div className="mt-6 text-center">
              <a
                className="text-green-700 hover:font-semibold cursor-pointer"
                href={rootURL + "/paola/self_assessment"}
              >
                {t.labelBackOverview}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
