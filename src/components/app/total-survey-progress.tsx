import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import Link from 'next/link';
import { ListChecks } from 'lucide-react';
import { useEffect, useState } from 'react';


// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getAllSurveysAndTasks } from '@/services/surveyService';
const initialItems = [
    { id: '1', title: 'Mitarbeiterzufriedenheit 2024', progress: 75, href: '#', completed: false },
    { id: '2', title: 'Feedback zur Arbeitsumgebung', progress: 40, href: '#', completed: false },
    { id: '3', title: 'IT-Service-Bewertung', progress: 90, href: '#', completed: false },
    { id: '4', title: 'Schulungs- und Entwicklungsbedarf', progress: 25, href: '#', completed: false },
    { id: '5', title: 'Sicherheitsschulung', progress: 100, href: '/tasks', completed: true },
    { id: '6', title: 'Datenschutz-Training', progress: 75, href: '/tasks', completed: false },
    { id: '7', title: 'Compliance-Richtlinien', progress: 20, href: '/tasks', completed: false },
    { id: '8', title: 'Onboarding-Aufgaben', progress: 50, href: '/tasks', completed: false },
];

export function TotalSurveyProgress() {
  const [allItems, setAllItems] = useState(initialItems);

  // useEffect(() => {
  //   // TODO: Daten aus der Datenbank laden
  //   // const fetchData = async () => {
  //   //   const data = await getAllSurveysAndTasks();
  //   //   setAllItems(data);
  //   // };
  //   // fetchData();
  // }, []);

  return (
    <div className="space-y-4">
      {allItems.map((item) => (
        <div
          key={item.id}
          className="flex flex-col items-start gap-4 rounded-lg border p-3 sm:flex-row sm:items-center"
        >
          <div className="flex w-full flex-grow items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-2">
              <ListChecks className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">{item.title}</p>
            </div>
          </div>
          <div className="w-full sm:w-40">
            <Progress value={item.progress} className="h-2" />
            <p className="mt-1 text-xs text-muted-foreground">
              {item.progress}% abgeschlossen
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="w-full sm:w-auto" disabled={item.completed}>
            <Link href={item.href}>{item.completed ? 'Abgeschlossen' : 'Starten'}</Link>
          </Button>
        </div>
      ))}
    </div>
  );
}
