"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "./ui/button";
import { ChevronDown, ChevronUp, Loader2, ArrowBigUp, Lock, Users, GraduationCap } from "lucide-react";
import { Input } from "./ui/input";
import { useTranslation } from "../hooks/useTranslation";
import { useCourse } from "../contexts/CourseContext";
// --- Interfaces ---

interface Task {
  id: number;
  text: string;
  completed: boolean;
  created_at: string;
  // NEU: Feld für den Status
  is_public: boolean;
  // Kurszuordnung
  course_id: number | null;
  course_title: string | null;
  // Upvotes anderer Studierender (nur bei öffentlichen Fragen möglich)
  vote_count: number;
  // Reichweite einer geteilten Frage: ganzer Kurs oder nur Lehrende/Tutor:innen
  share_scope?: ShareScope;
}

interface NewTaskResponse extends Task {}

// Öffentliche Frage aus dem eigenen Kurs (auch von anderen Studierenden).
// Die Autor:innen bleiben anonym, nur is_mine kennzeichnet die eigenen Fragen.
interface SharedQuestion {
  id: number;
  text: string;
  created_at: string;
  completed: boolean;
  course_id: number | null;
  course_title: string | null;
  is_mine: boolean;
  vote_count: number;
  has_voted: boolean;
  share_scope?: ShareScope;
}

// Reichweite einer geteilten Frage (siehe tasks.share_scope in der DB)
type ShareScope = "course" | "staff";

// Sichtbarkeitsmodus im Eingabebereich. "staff" ist ebenfalls geteilt
// (is_public = 1), aber nur für Lehrende/Tutor:innen des Kurses sichtbar.
type Visibility = "private" | "staff" | "public";

// --- TaskManager Komponente ---

const TaskManager: React.FC = () => {
  const { t } = useTranslation();
  const { selectedCourseId, selectedCourse } = useCourse();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [showOldTasks, setShowOldTasks] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // NEU: State für den Standard-Tag/Sichtbarkeit (Standard ist 'private')
  const [visibility, setVisibility] = useState<Visibility>("private");
  // Öffentliche Fragen des aktuell gewählten Kurses (inkl. eigener)
  const [sharedQuestions, setSharedQuestions] = useState<SharedQuestion[]>([]);
  const [sharedLoading, setSharedLoading] = useState(false);

  // --- API Kommunikation: Lesen ---

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/paola/api/tasks", { credentials: "include" });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || `Fehler beim Laden der Tasks: ${res.statusText}`);
      }
      const data: Task[] = await res.json(); // Annahme, dass die API jetzt das is_public Feld zurückgibt

      if (Array.isArray(data)) {
        // Sortierung: unvollständige zuerst, dann nach Erstellungsdatum (neueste zuerst)
        const sortedData = data.sort((a, b) => {
          if (a.completed === b.completed) {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          }
          return a.completed ? 1 : -1;
        });
        setTasks(sortedData);
      } else {
        console.error("API did not return an array:", data);
        setTasks([]);
      }
    } catch (error) {
      console.error("Fehler beim Laden der Tasks:", error);
      setError(error instanceof Error ? error.message : "Unbekannter Fehler beim Laden.");
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // --- API Kommunikation: öffentliche Fragen des Kurses ---

  const fetchSharedQuestions = useCallback(async () => {
    if (selectedCourseId == null) {
      setSharedQuestions([]);
      return;
    }
    setSharedLoading(true);
    try {
      const res = await fetch(`/paola/api/tasks/public?course_id=${selectedCourseId}`, { credentials: "include" });
      if (!res.ok) throw new Error("shared questions request failed");
      const data = await res.json();
      setSharedQuestions(Array.isArray(data.questions) ? data.questions : []);
    } catch (err) {
      console.error("Fehler beim Laden der öffentlichen Fragen:", err);
      setSharedQuestions([]);
    } finally {
      setSharedLoading(false);
    }
  }, [selectedCourseId]);

  useEffect(() => {
    fetchSharedQuestions();
  }, [fetchSharedQuestions]);

  // Upvote setzen/zurücknehmen. Optimistisch, mit Rollback bei Fehler.
  const toggleVote = async (question: SharedQuestion) => {
    const optimistic = (list: SharedQuestion[], voted: boolean) =>
      list.map((q) =>
        q.id === question.id ? { ...q, has_voted: voted, vote_count: q.vote_count + (voted ? 1 : -1) } : q
      );
    setSharedQuestions((prev) => optimistic(prev, !question.has_voted));
    try {
      const res = await fetch("/paola/api/tasks/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ task_id: question.id }),
      });
      if (!res.ok) throw new Error("vote failed");
      const data = await res.json();
      setSharedQuestions((prev) =>
        prev.map((q) => (q.id === question.id ? { ...q, has_voted: data.has_voted, vote_count: data.vote_count } : q))
      );
      // eigene Frage: Zähler in der eigenen Liste mitziehen
      setTasks((prev) => prev.map((t) => (t.id === question.id ? { ...t, vote_count: data.vote_count } : t)));
    } catch (err) {
      console.error(err);
      setSharedQuestions((prev) => optimistic(prev, question.has_voted));
      setError(t.taskVoteError);
    }
  };

  // Sichtbarkeit einer bereits gestellten Frage nachträglich ändern
  const changeVisibility = async (task: Task) => {
    // Durchschalten: privat -> für den Kurs -> nur Lehrende/Tutor:innen -> privat
    const current: Visibility = !task.is_public ? "private" : task.share_scope === "staff" ? "staff" : "public";
    const next: Visibility = current === "private" ? "public" : current === "public" ? "staff" : "private";
    const nextPublic = next !== "private";
    const nextScope: ShareScope = next === "staff" ? "staff" : "course";
    if (nextPublic && task.course_id == null) {
      setError(t.taskPublicNeedsCourse);
      return;
    }
    setError(null);
    const previous = tasks;
    setTasks((prev) =>
      prev.map((tk) => (tk.id === task.id ? { ...tk, is_public: nextPublic, share_scope: nextScope } : tk))
    );
    try {
      const res = await fetch("/paola/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id: task.id, is_public: nextPublic, share_scope: nextScope }),
      });
      if (!res.ok) throw new Error("visibility update failed");
      fetchSharedQuestions();
    } catch (err) {
      console.error(err);
      setTasks(previous);
      setError(t.taskVisibilityError);
    }
  };

  // --- API Kommunikation: Task hinzufügen (Optimistisch) ---

  const addTask = useCallback(async () => {
    const trimmedText = newTaskText.trim();
    if (!trimmedText) return;

    const isPublic = visibility !== "private"; // Wert für die Datenbank
    const shareScope: ShareScope = visibility === "staff" ? "staff" : "course";

    // Öffentliche Fragen gehen immer an genau einen Kurs; ohne gewählten Kurs
    // gibt es keine Zielgruppe (siehe pages/api/tasks.ts).
    if (isPublic && selectedCourseId == null) {
      setError(t.taskPublicNeedsCourse);
      return;
    }

    setIsAdding(true);
    setError(null);

    try {
      const res = await fetch("/paola/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmedText,
          is_public: isPublic,
          share_scope: shareScope,
          course_id: selectedCourseId,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Task konnte nicht gespeichert werden");
      }

      // OPTIMISTISCHES UPDATE: Den neuen Task direkt in den State einfügen
      const newTask: NewTaskResponse = await res.json();

      const createdTask: Task = {
        ...newTask,
        created_at: newTask.created_at || new Date().toISOString(),
        completed: newTask.completed || false,
        is_public: newTask.is_public ?? isPublic, // is_public aus Antwort oder lokalem State
        course_id: newTask.course_id ?? selectedCourseId ?? null,
        course_title: newTask.course_title ?? selectedCourse?.title ?? null,
        vote_count: newTask.vote_count ?? 0,
        share_scope: newTask.share_scope ?? shareScope,
      };

      setTasks((prevTasks) => [createdTask, ...prevTasks]);
      setNewTaskText("");
      // Öffentliche Frage erscheint sofort in der Kursliste
      if (isPublic) fetchSharedQuestions();
    } catch (error) {
      console.error(error);
      setError(error instanceof Error ? error.message : t.taskAddError);
    } finally {
      setIsAdding(false);
    }
  }, [newTaskText, visibility, selectedCourseId, selectedCourse, fetchSharedQuestions, t]);

  // --- API Kommunikation: Status ändern ---
  // ... (toggleTaskCompletion bleibt unverändert, da es den is_public Status nicht ändert)
  const toggleTaskCompletion = async (id: number, completed: boolean) => {
    setError(null);
    try {
      const newCompletedStatus = !completed;

      // **ÄNDERUNG: Lokales (optimistisches) Update & NEU-SORTIEREN**
      setTasks((prevTasks) => {
        const updatedTasks = prevTasks.map((task) =>
          task.id === id ? { ...task, completed: newCompletedStatus } : task
        );

        // Erneute Sortierung, um den erledigten Task nach unten zu verschieben
        return updatedTasks.sort((a, b) => {
          if (a.completed === b.completed) {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          }
          // uncompleted Tasks (-1) kommen vor completed Tasks (1)
          return a.completed ? 1 : -1;
        });
      });

      const res = await fetch("/paola/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, completed: newCompletedStatus }),
      });

      if (!res.ok) {
        // Bei Fehler: Rollback des lokalen States (und somit auch der Sortierung)
        setTasks((prevTasks) => prevTasks.map((task) => (task.id === id ? { ...task, completed: completed } : task)));
        throw new Error("Update fehlgeschlagen");
      }
    } catch (error) {
      console.error(error);
      setError(error instanceof Error ? error.message : "Fehler beim Status-Update.");
    }
  };

  // --- API Kommunikation: Löschen ---
  // ... (deleteTask bleibt unverändert)
  const deleteTask = async (id: number) => {
    setError(null);
    // Lokales (optimistisches) Update vor dem API-Aufruf
    const originalTasks = tasks;
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));

    try {
      const res = await fetch("/paola/api/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        // Bei Fehler: Rollback des lokalen States
        setTasks(originalTasks);
        throw new Error(t.taskDeleteError);
      }
      // gelöschte öffentliche Frage aus der Kursliste nehmen
      fetchSharedQuestions();
    } catch (error) {
      console.error(error);
      setError(error instanceof Error ? error.message : t.taskDeleteError);
    }
  };

  // --- Filter-Logik (Älter als 7 Tage) ---
  // ... (useMemo bleibt unverändert)

  const { currentTasks, oldTasks } = useMemo(() => {
    if (!Array.isArray(tasks)) return { currentTasks: [], oldTasks: [] };

    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    const current = tasks.filter((task) => new Date(task.created_at).getTime() > oneWeekAgo);
    const old = tasks.filter((task) => new Date(task.created_at).getTime() <= oneWeekAgo);

    return { currentTasks: current, oldTasks: old };
  }, [tasks]);

  // --- Rendering ---

  if (loading && tasks.length === 0)
    return (
      <div className="p-4 flex items-center justify-center">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t.taksLoading}
      </div>
    );

  return (
    <div className="min-h-screen flex flex-col justify-top items-center p-4">
      <div className="w-full max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">{t.tasksPageTitle}</h2>
        <a style={{ fontSize: "0.8rem" }} className="text-xs mb-3">
          {t.tasksPageDesc1} <br />{" "}
        </a>
        <a style={{ fontSize: "0.8rem" }} className="text-xs mb-3">
          {t.tasksPageDesc2}
        </a>
        {/* Fehleranzeige */}
        {error && (
          <div className="p-3 mb-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {t.taskErrorPrefix}: {error}
          </div>
        )}

        {/* Eingabebereich: Sichtbarkeit wird explizit gewählt und erklärt */}
        <div className="add-task-section p-4 border rounded-lg mb-6 bg-white shadow-md">
          <div className="flex flex-wrap items-center gap-3">
            {/* Auswahl der Sichtbarkeit: privat oder für den Kurs sichtbar */}
            <div className="flex flex-shrink-0 rounded-md border p-0.5">
              <button
                type="button"
                onClick={() => setVisibility("private")}
                className={`flex items-center gap-1 rounded px-3 py-1.5 text-sm ${
                  visibility === "private"
                    ? "bg-green-100 font-medium text-green-800"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Lock className="h-4 w-4" />
                {t.taskPrivate}
              </button>
              <button
                type="button"
                onClick={() => setVisibility("public")}
                className={`flex items-center gap-1 rounded px-3 py-1.5 text-sm ${
                  visibility === "public"
                    ? "bg-green-100 font-medium text-green-800"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Users className="h-4 w-4" />
                {t.taskPublic}
              </button>
              {/* Nur an die Lehrenden/Tutor:innen des Kurses, nicht an Mitstudierende */}
              <button
                type="button"
                onClick={() => setVisibility("staff")}
                title={t.taskMakeStaffOnly}
                className={`flex items-center gap-1 rounded px-3 py-1.5 text-sm ${
                  visibility === "staff"
                    ? "bg-green-100 font-medium text-green-800"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <GraduationCap className="h-4 w-4" />
                {t.taskStaffOnly}
              </button>
            </div>

            <Input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder={t.addTasksPlaceholder}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              className="flex-1 min-w-[200px]"
              disabled={isAdding}
            />
            <Button onClick={addTask} disabled={!newTaskText.trim() || isAdding} variant="outline" size="sm">
              {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : t.addTaskButton}
            </Button>
          </div>

          {/* Klarstellung, wer die Frage zu sehen bekommt */}
          <p className="mt-3 text-xs text-gray-600">
            {visibility === "private"
              ? t.taskVisibilityPrivateInfo
              : (visibility === "staff" ? t.taskVisibilityStaffInfo : t.taskVisibilityPublicInfo).replace(
                  "{course}",
                  selectedCourse?.title ?? t.taskNoCourseSelected
                )}
          </p>
          {visibility !== "private" && selectedCourseId == null && (
            <p className="mt-1 text-xs text-red-600">{t.taskPublicNeedsCourse}</p>
          )}
        </div>

        {/* Öffentliche Fragen des Kurses mit Upvotes */}
        <div className="mb-8 border rounded-lg bg-white shadow-sm p-4">
          <h3 className="text-xl font-semibold">{t.sharedQuestionsTitle}</h3>
          <p className="mt-1 mb-3 text-xs text-gray-600">
            {t.sharedQuestionsDesc.replace("{course}", selectedCourse?.title ?? t.taskNoCourseSelected)}
          </p>
          {sharedLoading ? (
            <p className="flex items-center text-sm text-gray-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t.taksLoading}
            </p>
          ) : sharedQuestions.length === 0 ? (
            <p className="text-sm text-gray-500">{t.sharedQuestionsEmpty}</p>
          ) : (
            <ul className="space-y-2">
              {sharedQuestions.map((q) => (
                <li
                  key={q.id}
                  className={`flex items-center gap-3 rounded-lg border p-3 ${q.completed ? "bg-gray-50 opacity-70" : "bg-white"}`}
                >
                  {/* Upvote: eigene Fragen kann man nicht selbst hochstufen */}
                  <button
                    type="button"
                    onClick={() => toggleVote(q)}
                    disabled={q.is_mine}
                    title={q.is_mine ? t.taskVoteOwnQuestion : t.taskVoteTooltip}
                    aria-label={t.taskVoteTooltip}
                    className={`flex w-12 flex-shrink-0 flex-col items-center rounded-md border px-1 py-1 text-xs ${
                      q.is_mine
                        ? "cursor-not-allowed border-gray-200 text-gray-400"
                        : q.has_voted
                          ? "border-green-600 bg-green-50 text-green-700"
                          : "border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <ArrowBigUp className="h-4 w-4" fill={q.has_voted ? "currentColor" : "none"} />
                    <span className="font-medium">{q.vote_count}</span>
                  </button>
                  <span
                    className={`flex-1 min-w-0 text-base ${q.completed ? "text-gray-500 line-through" : "text-gray-900"}`}
                  >
                    {q.text}
                  </span>
                  {/* Kennzeichnet Fragen, die nur an die Lehrenden/Tutor:innen gingen */}
                  {q.share_scope === "staff" && (
                    <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                      <GraduationCap className="h-3 w-3" />
                      {t.taskStaffBadge}
                    </span>
                  )}
                  {q.is_mine && (
                    <span className="whitespace-nowrap rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                      {t.taskYourQuestion}
                    </span>
                  )}
                  <span className="hidden whitespace-nowrap text-xs text-gray-400 md:inline">
                    {new Date(q.created_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="task-list-section">
          {/* 1. Aktuelle Tasks (letzte 7 Tage) */}
          <h3 className="text-xl font-semibold mb-3">
            {t.currentTasksOpen} ({currentTasks.length})
          </h3>
          <p className="mb-3 text-xs text-gray-600">{t.myQuestionsPrivacyNote}</p>
          <ul className="task-list space-y-3">
            {currentTasks.length === 0 && oldTasks.length === 0 && !loading ? (
              <p className="p-4 text-center text-gray-500 bg-gray-50 rounded-lg">{t.noCurrentTasks}</p>
            ) : (
              currentTasks.map((task) => (
                <li
                  key={task.id}
                  className={`flex items-center justify-between border p-4 rounded-lg shadow-sm transition duration-150 ease-in-out hover:shadow-md ${task.completed ? "bg-gray-50 opacity-70" : "bg-white"}`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTaskCompletion(task.id, task.completed)}
                      className="h-5 w-5 accent-green-600 border-gray-500 rounded focus:ring-green-500 cursor-pointer"
                    />
                    {/* Sichtbarkeits-Tag, per Klick umschaltbar */}
                    <button
                      type="button"
                      onClick={() => changeVisibility(task)}
                      title={
                        !task.is_public
                          ? t.taskMakePublic
                          : task.share_scope === "staff"
                            ? t.taskMakePrivate
                            : t.taskMakeStaffOnly
                      }
                      className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${task.is_public ? "bg-green-600 text-white" : "bg-yellow-100 text-yellow-800"}`}
                    >
                      {!task.is_public ? t.taskPrivate : task.share_scope === "staff" ? t.taskStaffOnly : t.taskPublic}
                    </button>
                    {/* Zustimmung anderer Studierender zur eigenen öffentlichen Frage */}
                    {task.is_public && (
                      <span
                        className="flex items-center gap-0.5 text-xs text-gray-500 whitespace-nowrap"
                        title={t.taskVoteCountTooltip}
                      >
                        <ArrowBigUp className="h-4 w-4" />
                        {task.vote_count ?? 0}
                      </span>
                    )}
                    {/* Kurs-Tag zur Unterscheidung der offenen Fragen nach Kurs */}
                    {task.course_title && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap bg-green-100 text-green-800">
                        {task.course_title}
                      </span>
                    )}
                    <span
                      className={`truncate text-base flex-1 ${task.completed ? "line-through text-gray-500" : "text-gray-900"}`}
                      title={task.text}
                    >
                      {task.text}
                    </span>
                    <span className="text-xs text-gray-400 whitespace-nowrap hidden md:inline">
                      ({t.createAt}: {new Date(task.created_at).toLocaleDateString()})
                    </span>
                  </div>
                  <Button
                    onClick={() => deleteTask(task.id)}
                    variant="ghost"
                    size="icon"
                    className="ml-4 flex-shrink-0 text-red-500 hover:bg-red-50"
                  >
                    <span className="sr-only">{t.loeschen}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-trash-2"
                    >
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      <line x1="10" x2="10" y1="11" y2="17" />
                      <line x1="14" x2="14" y1="11" y2="17" />
                    </svg>
                  </Button>
                </li>
              ))
            )}
          </ul>

          {/* 2. Ältere Tasks (Dropdown/Ausblendbar) */}
          {oldTasks.length > 0 && (
            <div className="mt-8 border-t pt-4">
              <Button
                onClick={() => setShowOldTasks(!showOldTasks)}
                variant="link"
                className="w-full justify-start text-sm text-green-700 p-0"
              >
                {showOldTasks ? <ChevronUp className="h-4 w-4 mr-2" /> : <ChevronDown className="h-4 w-4 mr-2" />}
                {t.taskArchiveTitle} ({oldTasks.length})
              </Button>

              {showOldTasks && (
                <ul className="task-list space-y-3 mt-4">
                  {oldTasks.map((task) => (
                    <li
                      key={task.id}
                      className={`flex items-center justify-between border p-4 rounded-lg shadow-inner opacity-80 ${task.completed ? "bg-gray-200 opacity-60" : "bg-gray-100"}`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTaskCompletion(task.id, task.completed)}
                          className="h-4 w-4 accent-green-600 border-gray-300 rounded cursor-pointer"
                        />
                        {/* Sichtbarkeits-Tag (kleiner), per Klick umschaltbar */}
                        <button
                          type="button"
                          onClick={() => changeVisibility(task)}
                          title={task.is_public ? t.taskMakePrivate : t.taskMakePublic}
                          className={`text-xs font-medium px-1.5 py-0 rounded-full whitespace-nowrap ${task.is_public ? "bg-green-600 text-white" : "bg-yellow-100 text-yellow-800"}`}
                        >
                          {task.is_public ? t.taskPublic : t.taskPrivate}
                        </button>
                        {task.is_public && (
                          <span
                            className="flex items-center gap-0.5 text-xs text-gray-500 whitespace-nowrap"
                            title={t.taskVoteCountTooltip}
                          >
                            <ArrowBigUp className="h-4 w-4" />
                            {task.vote_count ?? 0}
                          </span>
                        )}
                        {/* Kurs-Tag zur Unterscheidung der offenen Fragen nach Kurs */}
                        {task.course_title && (
                          <span className="text-xs font-medium px-1.5 py-0 rounded-full whitespace-nowrap bg-green-100 text-green-800">
                            {task.course_title}
                          </span>
                        )}
                        <span
                          className={`truncate text-sm flex-1 ${task.completed ? "line-through text-gray-500" : "text-gray-700"}`}
                          title={task.text}
                        >
                          {task.text}
                        </span>
                        <span className="text-xs text-gray-400 whitespace-nowrap hidden md:inline">
                          ({t.createAt}: {new Date(task.created_at).toLocaleDateString()})
                        </span>
                      </div>
                      <Button
                        onClick={() => deleteTask(task.id)}
                        variant="ghost"
                        size="icon"
                        className="ml-4 flex-shrink-0 text-red-400 hover:bg-red-50"
                      >
                        <span className="sr-only">{t.loeschen}</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-trash-2"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          <line x1="10" x2="10" y1="11" y2="17" />
                          <line x1="14" x2="14" y1="11" y2="17" />
                        </svg>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskManager;
