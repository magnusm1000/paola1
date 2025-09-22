import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import Link from 'next/link';
import { ListChecks } from 'lucide-react';
import { useEffect, useState } from 'react';


// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getIncompleteSurveys } from '@/services/surveyService';
const initialSurveys = [
  { id: '1', title: 'Mitarbeiterzufriedenheit 2024', progress: 75, href: '#', completed: false },
  { id: '2', title: 'Feedback zur Arbeitsumgebung', progress: 40, href: '#', completed: false },
  { id: '3', title: 'IT-Service-Bewertung', progress: 90, href: '#', completed: false },
  { id: '4', title: 'Schulungs- und Entwicklungsbedarf', progress: 25, href: '#', completed: true },
];

export function SurveyProgressList() {
  const [surveys, setSurveys] = useState(initialSurveys);
  // useEffect(() => {
  //   // TODO: Daten aus der Datenbank laden
  //   // const fetchSurveys = async () => {
  //   //   const surveyData = await getIncompleteSurveys();
  //   //   setSurveys(surveyData);
  //   // };
  //   // fetchSurveys();
  // }, []);

  const incompleteSurveys = surveys.filter(survey => !survey.completed);

  return (
    <div className="space-y-4">
        <h3 className="text-lg font-semibold">Noch zu erledigen</h3>
      {incompleteSurveys.map((survey) => (
        <div
          key={survey.id}
          className="flex flex-col items-start gap-4 rounded-lg border p-3 sm:flex-row sm:items-center"
        >
          <div className="flex w-full flex-grow items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-2">
              <ListChecks className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">{survey.title}</p>
            </div>
          </div>
          <div className="w-full sm:w-40">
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
  );
}
