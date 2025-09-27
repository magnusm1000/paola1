'use client';
// src/components/taskmanager.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '../components/ui/button';

interface Task {
  id: number;
  text: string;
  completed: boolean;
}

const TaskManager: React.FC = () => {
  // Initialize tasks with an empty array.
  // The tasks will be loaded from localStorage only on the client side.
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // State for the new task input field
  const [newTaskText, setNewTaskText] = useState('');

  // 🔄 Use useEffect to load tasks from localStorage after the component mounts
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  // 💾 Use useEffect to save tasks to localStorage whenever the tasks state changes
  useEffect(() => {
    if (tasks.length > 0) { // Avoid saving empty array on initial render
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  // Funktion zum Hinzufügen einer neuen Aufgabe
  const addTask = () => {
    if (newTaskText.trim()) {
      const newTask: Task = {
        id: Date.now(),
        text: newTaskText.trim(), // Trim whitespace from the input
        completed: false,
      };
      setTasks([...tasks, newTask]);
      setNewTaskText('');
    }
  };

  // Funktion zum Umschalten des Erledigt-Status einer Aufgabe
  const toggleTaskCompletion = (id: number) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  // Funktion zum Löschen einer Aufgabe
  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  return (
    <div className="card p-4 shadow-sm">
      <h2 className='font-bold'>Offene Fragen / unklare Themen</h2>
<div className="card-content h-4"></div>
      <div className="add-task-section">
        <input
          type="text"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          placeholder="Frage/Thema,..."
          onKeyDownCapture={(e) => {
            if (e.key === 'Enter') {
              addTask();
            }
          }}
        />
        <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                <button onClick={addTask}>Hinzufügen</button>
         </Button>
       
        {/*<button onClick={addTask}>Hinzufügen</button>*/}
      </div>
<div className="h-4"></div>

      <div className="task-list-section">
        {tasks.length === 0 ? (
          <p>Ergänze offene Fragen!</p>
        ) : (
          <ul className="task-list">
            {tasks.map(task => (
              <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <div className="task-item-content">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTaskCompletion(task.id)}
                  />
                  <span className="task-text">{task.text}</span>
                </div>
                   <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                <button onClick={() => deleteTask(task.id)} className="delete-button">Löschen</button>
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