'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';

interface Task {
  id: number;
  text: string;
  completed: boolean;
}

const TaskManager: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');

  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (newTaskText.trim()) {
      const newTask: Task = {
        id: Date.now(),
        text: newTaskText.trim(),
        completed: false,
      };
      setTasks([...tasks, newTask]);
      setNewTaskText('');
    }
  };

  const toggleTaskCompletion = (id: number) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  return (
    <div className="container w-full flex-col">
      <h2 className="text-lg font-semibold md:text-xl">Offene Fragen / unklare Themen</h2>
      <div className="h-4"></div>

      <div className="add-task-section flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <input
          type="text"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          placeholder="Frage/Thema,..."
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          className="border px-2 py-1 flex-1"
        />
        <Button onClick={addTask} variant="outline" size="sm">
          Hinzufügen
        </Button>
      </div>

      <div className="h-4"></div>

      <div className="task-list-section">
        {tasks.length === 0 ? (
          <p>Ergänze offene Fragen!</p>
        ) : (
          <ul className="task-list space-y-2">
            {tasks.map(task => (
              <li key={task.id} className="flex items-center justify-between border p-2 rounded">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTaskCompletion(task.id)}
                  />
                  <span className={task.completed ? 'line-through text-gray-500' : ''}>
                    {task.text}
                  </span>
                </div>
                <Button onClick={() => deleteTask(task.id)} className="card w-full sm:w-auto" variant="outline" size="sm">
                  Löschen
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default TaskManager;
