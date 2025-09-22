import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import Link from 'next/link';
import { ListChecks, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getSurveys, getTasks } from '@/services/surveyService';

const initialSurveys = [
  { id: '1', title: 'Mitarbeiterzufriedenheit 2024', progress: 75, href: '#' },
  { id: '2', title: 'Feedback zur Arbeitsumgebung', progress: 40, href: '#' },
  { id: '3', title: 'IT-Service-Bewertung', progress: 90, href: '#' },
  { id: '4', title: 'Schulungs- und Entwicklungsbedarf', progress: 25, href: '#' },
];

const initialTasks = [
    { id: '1', title: 'Onboarding-Aufgaben', progress: 50, href: '/tasks' },
    { id: '2', title: 'Sicherheitsschulung', progress: 100, href: '/tasks' },
];

export function SurveyList() {
  const [surveys, setSurveys] = useState(initialSurveys);
  const [tasks, setTasks] = useState(initialTasks);

  // useEffect(() => {
  //   // TODO: Daten aus der Datenbank laden
  //   // const fetchData = async () => {
  //   //   const surveyData = await getSurveys();
  //   //   setSurveys(surveyData);
  //   //   const taskData = await getTasks(); // Annahme: getTasks holt nur relevante Aufgaben für die Liste
  //   //   setTasks(taskData);
  //   // };
  //   // fetchData();
  // }, []);


  return (
    <>
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="font-headline">Zeit zur Bearbeitung von Aufgaben</CardTitle>
        <CardDescription>
          {/* TODO: Die Gesamtzeit sollte aus den Aufgabendaten berechnet werden. */}
          Aktuelle Lernzeit: 2h 30min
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
                <div className="flex-1 space-y-1 sm:hidden">
                  <p className="font-medium">{task.title}</p>
                </div>
              </div>
              <div className="hidden flex-1 space-y-1 sm:block">
                  <p className="font-medium">{task.title}</p>
                </div>
              <div className="w-full sm:w-48">
                <Progress value={task.progress} className="h-2" />
                <p className="mt-1 text-xs text-muted-foreground">
                  {task.progress}% abgeschlossen
                </p>
              </div>
              <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                <Link href={task.href}>Starten</Link>
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="font-headline">Aktuelle Umfragen</CardTitle>
        <CardDescription>
          Wählen Sie eine Umfrage aus, um zu beginnen oder fortzufahren.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {surveys.map((survey) => (
            <div
              key={survey.id}
              className="flex flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <ListChecks className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1 sm:hidden">
                  <p className="font-medium">{survey.title}</p>
                </div>
              </div>
              <div className="hidden flex-1 space-y-1 sm:block">
                  <p className="font-medium">{survey.title}</p>
                </div>
              <div className="w-full sm:w-48">
                <Progress value={survey.progress} className="h-2" />
                <p className="mt-1 text-xs text-muted-foreground">
                  {survey.progress}% abgeschlossen
                </p>
              </div>
              <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                <Link href={survey.href}>Starten</Link>
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
    </>
  );
}
