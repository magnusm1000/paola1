'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '../components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react'; // Beispiel-Icons

interface Task {
    id: number;
    text: string;
    completed: boolean;
    created_at: string; // Neu: Muss von der DB kommen
}

const TaskManager: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTaskText, setNewTaskText] = useState('');
    const [loading, setLoading] = useState(true);
    const [showOldTasks, setShowOldTasks] = useState(true);

    // --- API Kommunikation ---

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/tasks');
            if (!res.ok) throw new Error('Fehler beim Laden der Tasks');
            const data: Task[] = await res.json();
            setTasks(data);
        } catch (error) {
            console.error(error);
            // Optional: Zeige Fehlermeldung
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const addTask = async () => {
        if (newTaskText.trim()) {
            try {
                const res = await fetch('/api/tasks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: newTaskText.trim() }),
                });

                if (!res.ok) throw new Error('Task konnte nicht gespeichert werden');
                const newTaskFromDb: Task = await res.json();
                
                // Füge den neuen Task (inkl. der DB-ID und created_at) vorne ein
                setTasks([newTaskFromDb, ...tasks]); 
                setNewTaskText('');
            } catch (error) {
                console.error(error);
            }
        }
    };

    const toggleTaskCompletion = async (id: number, completed: boolean) => {
        try {
            const newCompletedStatus = !completed;
            const res = await fetch('/api/tasks', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, completed: newCompletedStatus }),
            });

            if (res.ok) {
                // Update den lokalen State nur bei Erfolg
                setTasks(tasks.map(task =>
                    task.id === id ? { ...task, completed: newCompletedStatus } : task
                ));
            } else {
                throw new Error('Update fehlgeschlagen');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const deleteTask = async (id: number) => {
        try {
            const res = await fetch('/api/tasks', {
                method: 'DELETE', // Führt ein Soft-Delete im Backend durch
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            });

            if (res.ok) {
                // Entferne den Task aus der UI
                setTasks(tasks.filter(task => task.id !== id));
            } else {
                throw new Error('Löschen fehlgeschlagen');
            }
        } catch (error) {
            console.error(error);
        }
    };

    // --- Filter-Logik (Älter als 7 Tage) ---

    const { currentTasks, oldTasks } = useMemo(() => {
        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        
        const current = tasks.filter(task => new Date(task.created_at).getTime() > oneWeekAgo);
        const old = tasks.filter(task => new Date(task.created_at).getTime() <= oneWeekAgo);

        return { currentTasks: current, oldTasks: old };
    }, [tasks]);

    if (loading) return <div className="p-4">Tasks werden geladen...</div>;

    // --- Rendering ---
    
    return (
        <div className="container w-full flex-col">
            <h2 className="text-lg font-semibold md:text-xl">Offene Fragen / unklare Themen</h2>
            <div className="h-4"></div>

            <div className="add-task-section flex gap-4 p-4 sm:p-6 md:p-8 border rounded-lg mb-4 bg-gray-50 dark:bg-gray-800">
                <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Frage/Thema,..."
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                    className="border px-2 py-1 flex-1 rounded-md"
                />
                <Button onClick={addTask} disabled={!newTaskText.trim()} variant="default" size="sm">
                    Hinzufügen
                </Button>
            </div>

            <div className="task-list-section">
                {currentTasks.length === 0 && oldTasks.length === 0 ? (
                    <p className="p-4 text-center text-gray-500">Ergänze offene Fragen!</p>
                ) : (
                    <ul className="task-list space-y-2">
                        {/* 1. Aktuelle Tasks (letzte 7 Tage) */}
                        {currentTasks.map(task => (
                            <li key={task.id} className="flex items-center justify-between border p-3 rounded bg-white dark:bg-gray-900 shadow-sm">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <input
                                        type="checkbox"
                                        checked={task.completed}
                                        onChange={() => toggleTaskCompletion(task.id, task.completed)}
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                                    />
                                    <span 
                                        className={`truncate ${task.completed ? 'line-through text-gray-500' : 'text-gray-900 dark:text-gray-100'}`}
                                        title={task.text}
                                    >
                                        {task.text}
                                    </span>
                                    <span className="text-xs text-gray-400 whitespace-nowrap hidden sm:inline">
                                        (Erstellt: {new Date(task.created_at).toLocaleDateString()})
                                    </span>
                                </div>
                                <Button onClick={() => deleteTask(task.id)} variant="destructive" size="sm" className="ml-4 flex-shrink-0">
                                    Löschen
                                </Button>
                            </li>
                        ))}
                        
                        {/* 2. Ältere Tasks (Dropdown/Ausblendbar) */}
                        {oldTasks.length > 0 && (
                            <div className="mt-4 border-t pt-4">
                                <Button 
                                    onClick={() => setShowOldTasks(!showOldTasks)} 
                                    variant="ghost" 
                                    className="w-full justify-start text-sm text-blue-600 dark:text-blue-400"
                                >
                                    {showOldTasks ? <ChevronUp className="h-4 w-4 mr-2" /> : <ChevronDown className="h-4 w-4 mr-2" />}
                                    Ältere Fragen/Themen ({oldTasks.length})
                                </Button>

                                {showOldTasks && (
                                    <ul className="task-list space-y-2 mt-2">
                                        {oldTasks.map(task => (
                                            <li key={task.id} className="flex items-center justify-between border p-3 rounded bg-gray-100 dark:bg-gray-700 shadow-sm opacity-75">
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <input
                                                        type="checkbox"
                                                        checked={task.completed}
                                                        onChange={() => toggleTaskCompletion(task.id, task.completed)}
                                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                                                    />
                                                    <span 
                                                        className={`truncate text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}
                                                        title={task.text}
                                                    >
                                                        {task.text}
                                                    </span>
                                                    <span className="text-xs text-gray-400 whitespace-nowrap hidden sm:inline">
                                                        (Erstellt: {new Date(task.created_at).toLocaleDateString()})
                                                    </span>
                                                </div>
                                                <Button onClick={() => deleteTask(task.id)} variant="destructive" size="sm" className="ml-4 flex-shrink-0">
                                                    Löschen
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default TaskManager;