'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Button } from '../../components/ui/button';
import Link from 'next/link';
import { Clock, Play, Pause, PlusCircle } from 'lucide-react';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Label } from '../../components/ui/label';

interface Task {
  id: string;
  title: string;
  progress: number;
  category: 'Vorbereitung' | 'Nachbereitung' | 'Sonstiges';
  time: number; // in seconds
  isActive: boolean;
  isPredefined: boolean;
  href?: string;
}

// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getTasks, createTask, updateTask, toggleTaskTimer } from '../../services/taskService';
const initialTasks: Task[] = [
    { id: '1', title: 'Onboarding-Aufgaben', progress: 50, category: 'Sonstiges', time: 0, isActive: false, isPredefined: true, href: '/tasks' },
    { id: '2', title: 'Sicherheitsschulung', progress: 100, category: 'Sonstiges', time: 0, isActive: false, isPredefined: true, href: '/tasks' },
    { id: '3', title: 'Datenschutz-Training', progress: 75, category: 'Sonstiges', time: 0, isActive: false, isPredefined: true, href: '/tasks' },
    { id: '4', title: 'Compliance-Richtlinien', progress: 20, category: 'Sonstiges', time: 0, isActive: false, isPredefined: true, href: '/tasks' },
];

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskCategory, setNewTaskCategory] = useState<'Vorbereitung' | 'Nachbereitung' | 'Sonstiges'>('Sonstiges');
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // useEffect(() => {
    //   // TODO: Daten aus der Datenbank laden
    //   // const fetchTasks = async () => {
    //   //   const dbTasks = await getTasks();
    //   //   setTasks(dbTasks);
    //   // };
    //   // fetchTasks();
    //   setTasks(initialTasks); // Temporär, bis DB angebunden ist
    // }, []);

    const activeTask = tasks.find(task => task.isActive);

    useEffect(() => {
        if (activeTask) {
            intervalRef.current = setInterval(() => {
                setTasks(prevTasks =>
                    prevTasks.map(task =>
                        task.id === activeTask.id ? { ...task, time: task.time + 1 } : task
                    )
                );
                // TODO: Zeit in der Datenbank speichern (optional, kann auch beim Pausieren passieren)
                // updateTask(activeTask.id, { time: activeTask.time + 1 });
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [activeTask]);

    const handleToggleTimer = async (taskId: string) => {
        const targetTask = tasks.find(t => t.id === taskId);
        if (!targetTask) return;

        // Optimistisches UI-Update
        setTasks(prevTasks => {
            const isAnyTaskActive = prevTasks.some(t => t.isActive);
            return prevTasks.map(task => {
                if (task.id === taskId) {
                    return { ...task, isActive: !task.isActive };
                }
                if (isAnyTaskActive && task.id !== taskId) {
                     return { ...task, isActive: false };
                }
                return task;
            });
        });
        
        // TODO: Status in der Datenbank speichern
        // try {
        //     await toggleTaskTimer(taskId, !targetTask.isActive);
        // } catch (error) {
        //     console.error("Fehler beim Umschalten des Timers:", error);
        //     // Rollback bei Fehler
        //     setTasks(tasks);
        // }
    };

    const handleCreateTask = async () => {
        if (newTaskTitle.trim() === '') return;
        const newTask: Omit<Task, 'id' | 'progress' | 'time' | 'isActive' | 'isPredefined'> & { title: string; category: 'Vorbereitung' | 'Nachbereitung' | 'Sonstiges' } = {
            title: newTaskTitle,
            category: newTaskCategory,
        };
        
        // TODO: Neue Aufgabe in der Datenbank speichern und die zurückgegebene Aufgabe zum State hinzufügen
        // try {
        //     const createdTask = await createTask(newTask);
        //     setTasks(prevTasks => [...prevTasks, createdTask]);
        //     setNewTaskTitle('');
        // } catch (error) {
        //     console.error("Fehler beim Erstellen der Aufgabe:", error);
        // }

        // Temporäre Implementierung ohne DB
        const createdTask: Task = {
            id: new Date().toISOString(),
            title: newTaskTitle,
            progress: 0,
            category: newTaskCategory,
            time: 0,
            isActive: false,
            isPredefined: false
        };
        setTasks(prevTasks => [...prevTasks, createdTask]);
        setNewTaskTitle('');
    };

    const formatTime = (totalSeconds: number) => {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };
    
    const totalLearningTime = tasks.reduce((acc, task) => acc + task.time, 0);


  return (
    <div className="flex w-full flex-col">
       <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Meine Aufgaben</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-4xl gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Neue Aufgabe erstellen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="task-title">Aufgabentitel</Label>
                        <Input id="task-title" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="z.B. Vorlesung nacharbeiten"/>
                    </div>
                     <div className="space-y-2">
                        <Label>Kategorie</Label>
                        <Select value={newTaskCategory} onValueChange={(value: 'Vorbereitung' | 'Nachbereitung' | 'Sonstiges') => setNewTaskCategory(value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Kategorie auswählen" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Vorbereitung">Vorbereitung</SelectItem>
                                <SelectItem value="Nachbereitung">Nachbereitung</SelectItem>
                                <SelectItem value="Sonstiges">Sonstiges</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={handleCreateTask} className="w-full sm:w-auto">
                        <PlusCircle className="mr-2"/>
                        Aufgabe erstellen
                    </Button>
                </CardContent>
            </Card>

             <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle className="font-headline">Zeit zur Bearbeitung von Aufgaben</CardTitle>
                    <CardDescription>
                    Aktuelle Lernzeit: {formatTime(totalLearningTime)}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                    {tasks.map((task) => (
                        <div
                        key={task.id}
                        className="flex flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
                        >
                        <div className="flex items-center gap-4">
                            <div className="rounded-lg bg-primary/10 p-3">
                            <Clock className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1 space-y-1">
                                <p className="font-medium">{task.title}</p>
                                {!task.isPredefined && <p className="text-xs text-muted-foreground">{task.category}</p>}
                            </div>
                        </div>
                        
                        <div className='ml-auto flex items-center gap-4'>
                            {task.isPredefined ? (
                                <>
                                <div className="w-full sm:w-48">
                                    <Progress value={task.progress} className="h-2" />
                                    <p className="mt-1 text-xs text-muted-foreground">
                                    {task.progress}% abgeschlossen
                                    </p>
                                </div>
                                <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                                    <Link href={task.href!}>Starten</Link>
                                </Button>
                                </>
                            ) : (
                                <>
                                    <span className="font-mono text-sm">{formatTime(task.time)}</span>
                                    <Button 
                                        variant="outline" 
                                        size="icon" 
                                        onClick={() => handleToggleTimer(task.id)}
                                        disabled={!!activeTask && !task.isActive}
                                    >
                                        {task.isActive ? <Pause className="h-4 w-4"/> : <Play className="h-4 w-4"/>}
                                        <span className="sr-only">{task.isActive ? 'Pause' : 'Start'}</span>
                                    </Button>
                                </>
                            )}
                        </div>
                        </div>
                    ))}
                    </div>
                </CardContent>
                </Card>
        </div>
      </main>
    </div>
  );
}
