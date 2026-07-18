import Head from "next/head";
import { useEffect, useMemo, useRef, useState } from "react";
import { Target, CheckCircle2, GripVertical, Plus, Trash2, CalendarClock, X, ChevronDown } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { cn } from "../../utils/utils";

interface SubtopicEntry {
  id: number;
  milestone_id: number;
  title: string;
  position: number;
  completed_at: string | null;
  created_at: string;
}

interface MilestoneEntry {
  id: number;
  title: string;
  description: string;
  position: number;
  due_date: string | null;
  created_at: string;
  subtopics: SubtopicEntry[];
}

// Ein Hauptthema ist überfällig, wenn ein Datum gesetzt ist, das in der
// Vergangenheit liegt und noch nicht alle Unterpunkte erledigt sind.
function isOverdue(m: MilestoneEntry): boolean {
  if (!m.due_date) return false;
  const allDone = m.subtopics.length > 0 && m.subtopics.every((s) => s.completed_at);
  if (allDone) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(m.due_date) < today;
}

export default function MilestonesOverview() {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const { t } = useTranslation();
  const [milestones, setMilestones] = useState<MilestoneEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  // Text der Eingabefelder zum Hinzufügen neuer Unterpunkte (pro Hauptthema)
  const [newSubtopic, setNewSubtopic] = useState<Record<number, string>>({});
  // Ein-/ausgeklappte Hauptthemen (id -> eingeklappt). In localStorage persistiert,
  // damit die kompakte Ansicht über Neuladen erhalten bleibt.
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem("milestonesCollapsed");
      if (raw) setCollapsed(JSON.parse(raw));
    } catch {
      // ungültiger/leerer Speicher wird ignoriert
    }
  }, []);

  const toggleCollapsed = (id: number) => {
    setCollapsed((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem("milestonesCollapsed", JSON.stringify(next));
      } catch {
        // localStorage kann fehlen
      }
      return next;
    });
  };

  // Drag-and-drop der Hauptthemen
  const dragIndex = useRef<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragHandleId, setDragHandleId] = useState<number | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const fetchMilestones = async () => {
    try {
      const response = await fetch(`${rootURL}/paola/api/milestones`);
      if (!response.ok) throw new Error("Failed to fetch milestones");
      const data = await response.json();
      const normalized: MilestoneEntry[] = (Array.isArray(data) ? data : []).map((m: any) => ({
        ...m,
        subtopics: Array.isArray(m.subtopics) ? m.subtopics : [],
      }));
      setMilestones(normalized);
    } catch (err) {
      console.error("Error loading milestones:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasMounted) fetchMilestones();
  }, [hasMounted]);

  // Hauptthemen

  const addMilestone = async () => {
    try {
      const res = await fetch(`${rootURL}/paola/api/milestones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", description: "" }),
      });
      if (!res.ok) return;
      const created: any = await res.json();
      setMilestones((prev) => [...prev, { ...created, subtopics: created.subtopics ?? [] }]);
    } catch (e) {
      console.error("Fehler beim Erstellen des Milestones:", e);
    }
  };

  const updateMilestoneField = (id: number, field: "title" | "description" | "due_date", value: string) => {
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  };

  const saveMilestone = async (m: MilestoneEntry) => {
    try {
      await fetch(`${rootURL}/paola/api/milestones`, {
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

  // Datum direkt beim Ändern speichern
  const saveDueDate = (id: number, value: string) => {
    const updated = milestones.map((m) => (m.id === id ? { ...m, due_date: value || null } : m));
    setMilestones(updated);
    const m = updated.find((x) => x.id === id);
    if (m) saveMilestone(m);
  };

  const removeMilestone = async (id: number) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    try {
      await fetch(`${rootURL}/paola/api/milestones`, {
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
      const res = await fetch(`${rootURL}/paola/api/milestone-subtopics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestone_id: milestoneId, title }),
      });
      if (!res.ok) return;
      const created: SubtopicEntry = await res.json();
      setMilestones((prev) =>
        prev.map((m) => (m.id === milestoneId ? { ...m, subtopics: [...m.subtopics, created] } : m))
      );
    } catch (e) {
      console.error("Fehler beim Erstellen des Unterpunkts:", e);
    }
  };

  const toggleSubtopic = async (milestoneId: number, subId: number, done: boolean) => {
    // optimistisch umschalten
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
      const response = await fetch(`${rootURL}/paola/api/milestone-subtopics`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: subId, done }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (err) {
      console.error("Error toggling subtopic:", err);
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
      await fetch(`${rootURL}/paola/api/milestone-subtopics`, {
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
      await fetch(`${rootURL}/paola/api/milestone-subtopics`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: subId }),
      });
    } catch (e) {
      console.error("Fehler beim Löschen des Unterpunkts:", e);
    }
  };

  const isMilestoneDone = (m: MilestoneEntry) => m.subtopics.length > 0 && m.subtopics.every((s) => s.completed_at);

  const persistOrder = async (ordered: MilestoneEntry[]) => {
    try {
      await fetch(`${rootURL}/paola/api/milestones`, {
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

  const doneCount = useMemo(() => milestones.filter((m) => isMilestoneDone(m)).length, [milestones]);
  const total = milestones.length;
  const progressPct = total > 0 ? (doneCount / total) * 100 : 0;
  const progressLabel = t.milestonesProgress
    .replace(/\{done\}/g, String(doneCount))
    .replace(/\{total\}/g, String(total));

  if (!hasMounted) {
    return <div className="min-h-screen flex flex-col items-center justify-center p-4">{t.loading}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center p-4">
      <Head>
        <title>{t.milestonesOverviewPageTitle}</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>
      <div className="w-full max-w-5xl mx-auto">
        <div className="flex flex-col gap-6 pt-20">
          <div className="card-content bg-white p-6 shadow-xl rounded-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center flex items-center justify-center gap-2">
              <Target size={24} />
              {t.milestonesOverviewTitle}
            </h2>

            {loading ? (
              <p className="text-center text-gray-500">{t.loading}</p>
            ) : (
              <>
                {/* Gesamtfortschritt über die Hauptthemen */}
                {milestones.length > 0 && (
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

                {milestones.length === 0 && <p className="mb-4 text-center text-gray-500">{t.milestonesEmpty}</p>}

                <div className="flex flex-col gap-4">
                  {milestones.map((m, index) => {
                    const subTotal = m.subtopics.length;
                    const subDone = m.subtopics.filter((s) => s.completed_at).length;
                    const subPct = subTotal > 0 ? (subDone / subTotal) * 100 : 0;
                    const milestoneDone = isMilestoneDone(m);
                    const isDragging = draggingId === m.id;
                    const overdue = isOverdue(m);
                    const isCollapsed = !!collapsed[m.id];

                    return (
                      <div
                        key={m.id}
                        draggable={dragHandleId === m.id}
                        onDragStart={() => handleDragStart(index, m.id)}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragOver={(e) => e.preventDefault()}
                        onDragEnd={handleDragEnd}
                        className={cn(
                          "group rounded-lg border p-4",
                          milestoneDone ? "border-green-300 bg-green-50/40" : "border-gray-200",
                          isDragging && "opacity-50 ring-2 ring-green-600"
                        )}
                      >
                        {/* Hauptthema */}
                        <div className="flex items-start gap-2">
                          <GripVertical
                            onMouseDown={() => setDragHandleId(m.id)}
                            onMouseUp={() => setDragHandleId(null)}
                            size={18}
                            className="mt-2.5 shrink-0 cursor-grab text-gray-300 hover:text-gray-400 active:cursor-grabbing"
                          />
                          {/* Ein-/Ausklappen der Unterpunkte */}
                          <button
                            type="button"
                            onClick={() => toggleCollapsed(m.id)}
                            aria-expanded={!isCollapsed}
                            aria-label={isCollapsed ? t.milestoneExpand : t.milestoneCollapse}
                            title={isCollapsed ? t.milestoneExpand : t.milestoneCollapse}
                            className="mt-2 shrink-0 rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                          >
                            <ChevronDown
                              className={cn("h-4 w-4 transition-transform", isCollapsed && "-rotate-90")}
                              aria-hidden
                            />
                          </button>
                          <div className="flex flex-1 flex-col">
                            <div className="flex items-center gap-2">
                              <Input
                                value={m.title}
                                onChange={(e) => updateMilestoneField(m.id, "title", e.target.value)}
                                onBlur={() => saveMilestone(m)}
                                placeholder={t.milestoneTitlePlaceholder}
                                className="flex-1 border-transparent bg-transparent px-1 text-lg font-semibold shadow-none hover:border-input focus-visible:border-input"
                              />
                              {milestoneDone && (
                                <CheckCircle2 size={18} className="shrink-0 text-green-600" aria-hidden />
                              )}
                            </div>
                            <textarea
                              value={m.description}
                              onChange={(e) => updateMilestoneField(m.id, "description", e.target.value)}
                              onBlur={() => saveMilestone(m)}
                              placeholder={t.milestoneDescPlaceholder}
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
                          </div>
                          <span className="mt-2 shrink-0 text-sm text-gray-500">
                            {t.milestonesProgress
                              .replace(/\{done\}/g, String(subDone))
                              .replace(/\{total\}/g, String(subTotal))}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeMilestone(m.id)}
                            aria-label={t.milestoneDelete}
                            title={t.milestoneDelete}
                            className="mt-2 shrink-0 rounded p-1 text-gray-400 opacity-0 transition-opacity hover:bg-gray-100 hover:text-red-600 group-hover:opacity-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Fortschritt des Hauptthemas */}
                        <div className="mt-2 ml-6 h-1.5 w-[calc(100%-1.5rem)] overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-green-600 transition-all duration-300"
                            style={{ width: `${subPct}%` }}
                          />
                        </div>

                        {/* Unterpunkte (ein-/ausklappbar) */}
                        {!isCollapsed && (
                          <>
                            <ul className="mt-3 ml-6 flex flex-col gap-1">
                              {m.subtopics.map((s) => {
                                const isDone = !!s.completed_at;
                                return (
                                  <li
                                    key={s.id}
                                    className="group/sub flex items-center gap-3 rounded-md px-1.5 py-0.5 hover:bg-gray-50"
                                  >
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
                                <li className="px-1.5 py-1 text-sm italic text-gray-400">{t.milestoneNoSubtopics}</li>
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
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Neues Hauptthema hinzufügen */}
                <button
                  type="button"
                  onClick={addMilestone}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-3 text-sm font-medium text-gray-500 transition-colors hover:border-green-500 hover:bg-green-50 hover:text-green-700"
                >
                  <Plus className="h-5 w-5" />
                  {t.milestoneAdd}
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
