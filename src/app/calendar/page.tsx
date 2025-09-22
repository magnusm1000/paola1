'use client';

import React, { useEffect, useState } from 'react';
import { Calendar } from '../../components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

// TODO: Diese Beispieldaten durch einen Datenbankaufruf ersetzen, der Aufgaben mit Datum und Zeit zurückgibt.
// Beispiel: import { getTasksByDay } from '@/services/taskService';
const dailyTasks = [
  { date: new Date(), tasks: [
      { title: 'Onboarding-Aufgaben', time: 3600 }, // 1 hour
      { title: 'Sicherheitsschulung', time: 1800 }, // 30 minutes
    ]
  },
  { date: new Date(new Date().setDate(new Date().getDate() - 2)), tasks: [
      { title: 'Datenschutz-Training', time: 2700 }, // 45 minutes
    ]
  },
   { date: new Date(2024, 6, 15), tasks: [
      { title: 'Feedback zur Arbeitsumgebung', time: 1200 },
    ]
  },
];


const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
        return `${hours}h ${minutes}min`;
    }
    if (minutes > 0) {
        return `${minutes}min`;
    }
    return `${seconds}s`;
};

export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  // const [tasks, setTasks] = useState([]);

  // useEffect(() => {
  //   // TODO: Daten aus der Datenbank laden
  //   // const fetchTasks = async () => {
  //   //   const data = await getTasksByDay();
  //   //   setTasks(data);
  //   // };
  //   // fetchTasks();
  // }, []);

  const taskDates = dailyTasks.map((day) => {
    const d = new Date(day.date);
    d.setHours(0,0,0,0);
    return d;
  });

  const modifiers = {
    taskDay: taskDates,
    today: new Date(),
  };

  const modifiersStyles = {
    taskDay: {
      border: '1px solid hsl(var(--primary))',
    },
    today: {
      color: 'hsl(var(--primary-foreground))',
      backgroundColor: 'hsl(var(--primary))',
    }
  };

  const selectedDayTasks = dailyTasks.find(
    (day) =>
      date &&
      new Date(day.date).getDate() === date.getDate() &&
      new Date(day.date).getMonth() === date.getMonth() &&
      new Date(day.date).getFullYear() === date.getFullYear()
  );

  const totalTimeForSelectedDay = selectedDayTasks?.tasks.reduce((acc, task) => acc + task.time, 0) || 0;

  return (
    <div className="flex w-full flex-col">
       <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Kalender</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-md gap-6">
          <Card className="shadow-sm">
            <CardContent className="p-0">
               <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                modifiers={modifiers}
                modifiersStyles={modifiersStyles}
                className="w-full"
              />
            </CardContent>
          </Card>
          {date && (
             <Card>
                <CardHeader>
                    <CardTitle className="text-xl">Aufgaben am {date?.toLocaleDateString('de-DE')}</CardTitle>
                    <CardDescription>Gesamtzeit: {formatTime(totalTimeForSelectedDay)}</CardDescription>
                </CardHeader>
                <CardContent>
                    {selectedDayTasks && selectedDayTasks.tasks.length > 0 ? (
                        <ul className="space-y-2">
                            {selectedDayTasks.tasks.map((task, index) => (
                                <li key={index} className="flex justify-between">
                                    <span>{task.title}</span>
                                    <span className="font-medium">{formatTime(task.time)}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>Keine Aufgaben an diesem Tag erfasst.</p>
                    )}
                </CardContent>
             </Card>
          )}
        </div>
      </main>
    </div>
  );
}
