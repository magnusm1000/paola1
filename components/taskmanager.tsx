'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from './ui/button';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { Input } from './ui/input';

// --- Interfaces ---

interface Task {
    id: number;
    text: string;
    completed: boolean;
    created_at: string;
    // NEU: Feld für den Status
    is_public: boolean;
}

interface NewTaskResponse extends Task { }

// NEU: Typ für den Sichtbarkeitsmodus
type Visibility = 'private' | 'public';

// --- TaskManager Komponente ---

const TaskManager: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTaskText, setNewTaskText] = useState('');
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [showOldTasks, setShowOldTasks] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // NEU: State für den Standard-Tag/Sichtbarkeit (Standard ist 'private')
    const [visibility, setVisibility] = useState<Visibility>('private');

    // --- API Kommunikation: Lesen ---

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/paola/api/tasks', { credentials: 'include' });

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

    // --- API Kommunikation: Task hinzufügen (Optimistisch) ---

    const addTask = useCallback(async () => {
        const trimmedText = newTaskText.trim();
        if (!trimmedText) return;

        setIsAdding(true);
        setError(null);

        const isPublic = visibility === 'public'; // Wert für die Datenbank

        try {
            const res = await fetch('/paola/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // NEU: is_public in den Body einfügen
                body: JSON.stringify({ text: trimmedText, is_public: isPublic }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || 'Task konnte nicht gespeichert werden');
            }

            // OPTIMISTISCHES UPDATE: Den neuen Task direkt in den State einfügen
            const newTask: NewTaskResponse = await res.json();

            const createdTask: Task = {
                ...newTask,
                created_at: newTask.created_at || new Date().toISOString(),
                completed: newTask.completed || false,
                is_public: newTask.is_public ?? isPublic, // is_public aus Antwort oder lokalem State
            };

            setTasks(prevTasks => [createdTask, ...prevTasks]);
            setNewTaskText('');

        } catch (error) {
            console.error(error);
            setError(error instanceof Error ? error.message : "Fehler beim Hinzufügen des Tasks.");
        } finally {
            setIsAdding(false);
        }
    }, [newTaskText, visibility]); // Abhängigkeit von 'visibility' hinzufügen

    // --- API Kommunikation: Status ändern ---
    // ... (toggleTaskCompletion bleibt unverändert, da es den is_public Status nicht ändert)
    const toggleTaskCompletion = async (id: number, completed: boolean) => {
        setError(null);
        try {
            const newCompletedStatus = !completed;

            // **ÄNDERUNG: Lokales (optimistisches) Update & NEU-SORTIEREN**
            setTasks(prevTasks => {
                const updatedTasks = prevTasks.map(task =>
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

            const res = await fetch('/paola/api/tasks', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, completed: newCompletedStatus }),
            });

            if (!res.ok) {
                // Bei Fehler: Rollback des lokalen States (und somit auch der Sortierung)
                setTasks(prevTasks => prevTasks.map(task =>
                    task.id === id ? { ...task, completed: completed } : task
                ));
                throw new Error('Update fehlgeschlagen');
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
        setTasks(prevTasks => prevTasks.filter(task => task.id !== id));

        try {
            const res = await fetch('/paola/api/tasks', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            });

            if (!res.ok) {
                // Bei Fehler: Rollback des lokalen States
                setTasks(originalTasks);
                throw new Error('Löschen fehlgeschlagen');
            }

        } catch (error) {
            console.error(error);
            setError(error instanceof Error ? error.message : "Fehler beim Löschen.");
        }
    };

    // --- Filter-Logik (Älter als 7 Tage) ---
    // ... (useMemo bleibt unverändert)

    const { currentTasks, oldTasks } = useMemo(() => {
        if (!Array.isArray(tasks)) return { currentTasks: [], oldTasks: [] };

        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

        const current = tasks.filter(task => new Date(task.created_at).getTime() > oneWeekAgo);
        const old = tasks.filter(task => new Date(task.created_at).getTime() <= oneWeekAgo);

        return { currentTasks: current, oldTasks: old };
    }, [tasks]);

    // --- Rendering ---

    if (loading && tasks.length === 0) return <div className="p-4 flex items-center justify-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Tasks werden geladen...</div>;

    return (
        <div className="min-h-screen flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-5xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">Offene Fragen & Themen</h2>
                <a style={{ fontSize: '0.8rem' }} className="text-xs mb-3">Hier können Sie sich unklare Themen notieren oder offene Fragen zur Veranstaltung notieren, um diese später zu klären. <br /> </a>
                <a style={{ fontSize: '0.8rem' }} className="text-xs mb-3">Hinweis: Private Einträge sind nur für Sie sichtbar, während Public-Einträge auch für Ihre Lehrenden und Tutoren einsehbar sind.</a>
                  {/* Fehleranzeige */}
                {error && (
                    <div className="p-3 mb-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                        Fehler: {error}
                    </div>
                )}

                {/* Eingabebereich mit neuem Button */}
                <div className="add-task-section flex gap-3 p-4 border rounded-lg mb-6 bg-white dark:bg-gray-800 shadow-md">
                    {/* NEU: Toggle Button für private/public */}
                    <div className="flex-shrink-0">
                        <Button
                            onClick={() => setVisibility(prev => prev === 'private' ? 'public' : 'private')}
                            variant={visibility === 'private' ? 'default' : 'outline'}
                            size="sm"
                            className={`min-w-[80px] ${visibility === 'public' ? 'bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200' : 'bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200'}`}
                        >
                            {visibility === 'private' ? 'Private' : 'Public'}
                        </Button>
                    </div>

                    <Input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="Neue Frage oder Thema hinzufügen..."
                        onKeyDown={(e) => e.key === 'Enter' && addTask()}
                        className="flex-1"
                        disabled={isAdding}
                    />
                    <Button
                        onClick={addTask}
                        disabled={!newTaskText.trim() || isAdding}
                        variant="outline"
                        size="sm"
                    >
                        {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Hinzufügen'}
                    </Button>
                </div>

                <div className="task-list-section">
                    {/* 1. Aktuelle Tasks (letzte 7 Tage) */}
                    <h3 className="text-xl font-semibold mb-3">Aktuell offene Themen ({currentTasks.length})</h3>
                    <a className="text-xs mb-3"></a>
                    <ul className="task-list space-y-3">
                        {currentTasks.length === 0 && oldTasks.length === 0 && !loading ? (
                            <p className="p-4 text-center text-gray-500 bg-gray-50 rounded-lg">Ergänzen Sie offene Fragen/Themen zur Vorlesung!</p>
                        ) : (
                            currentTasks.map(task => (
                                <li
                                    key={task.id}
                                    className={`flex items-center justify-between border p-4 rounded-lg shadow-sm transition duration-150 ease-in-out hover:shadow-md ${task.completed ? 'bg-gray-50 dark:bg-gray-800 opacity-70' : 'bg-white dark:bg-gray-900'}`}
                                >
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                        <input
                                            type="checkbox"
                                            checked={task.completed}
                                            onChange={() => toggleTaskCompletion(task.id, task.completed)}
                                            className="h-5 w-5 text-blue-600 border-gray-500 rounded focus:ring-blue-500 cursor-pointer"
                                        />
                                        {/* NEU: Tag-Anzeige vor dem Text */}
                                        <span
                                            className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${task.is_public ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}`}
                                        >
                                            {task.is_public ? 'Public' : 'Private'}
                                        </span>
                                        <span
                                            className={`truncate text-base flex-1 ${task.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-gray-100'}`}
                                            title={task.text}
                                        >
                                            {task.text}
                                        </span>
                                        <span className="text-xs text-gray-400 whitespace-nowrap hidden md:inline">
                                            (Erstellt: {new Date(task.created_at).toLocaleDateString()})
                                        </span>
                                    </div>
                                    <Button onClick={() => deleteTask(task.id)} variant="ghost" size="icon" className="ml-4 flex-shrink-0 text-red-500 hover:bg-red-50">
                                        <span className="sr-only">Löschen</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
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
                                className="w-full justify-start text-sm text-blue-600 dark:text-blue-400 p-0"
                            >
                                {showOldTasks ? <ChevronUp className="h-4 w-4 mr-2" /> : <ChevronDown className="h-4 w-4 mr-2" />}
                                Ältere Themen/Archiv ({oldTasks.length})
                            </Button>

                            {showOldTasks && (
                                <ul className="task-list space-y-3 mt-4">
                                    {oldTasks.map(task => (
                                        <li
                                            key={task.id}
                                            className={`flex items-center justify-between border p-4 rounded-lg shadow-inner opacity-80 ${task.completed ? 'bg-gray-200 dark:bg-gray-600 opacity-60' : 'bg-gray-100 dark:bg-gray-700'}`}
                                        >
                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                <input
                                                    type="checkbox"
                                                    checked={task.completed}
                                                    onChange={() => toggleTaskCompletion(task.id, task.completed)}
                                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded cursor-pointer"
                                                />
                                                {/* NEU: Tag-Anzeige vor dem Text (kleiner) */}
                                                <span
                                                    className={`text-xs font-medium px-1.5 py-0 rounded-full whitespace-nowrap ${task.is_public ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}`}
                                                >
                                                    {task.is_public ? 'Public' : 'Private'}
                                                </span>
                                                <span
                                                    className={`truncate text-sm flex-1 ${task.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}
                                                    title={task.text}
                                                >
                                                    {task.text}
                                                </span>
                                                <span className="text-xs text-gray-400 whitespace-nowrap hidden md:inline">
                                                    (Erstellt: {new Date(task.created_at).toLocaleDateString()})
                                                </span>
                                            </div>
                                            <Button onClick={() => deleteTask(task.id)} variant="ghost" size="icon" className="ml-4 flex-shrink-0 text-red-400 hover:bg-red-50">
                                                <span className="sr-only">Löschen</span>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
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