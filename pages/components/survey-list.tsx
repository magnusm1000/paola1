
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
//import ProgressBar from '../../utils/progressBar';
import { Button } from '../components/ui/button';
import Link from 'next/link';
import { ListChecks } from 'lucide-react';
import { useEffect, useState } from 'react';
//import { getSurveys } from '../services/surveyService';

// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getSurveys } from '@/services/surveyService';

const initialSurveys = [
  { id: '1', title: 'Aktuelles Übungsblatt', progress: 0, href: '#' },
  { id: '2', title: 'Wöchentliche Umfrage', progress: 40, href: '#' },
  { id: '3', title: 'Reflexionsfragen', progress: 90, href: '#' }
 // { id: '4', title: 'Offene Fragen', progress: 25, href: '/api/survey/questions?name=offeneFrage' },
];

// ToDo: Falls 100% erreicht, ausblenden und ans Ende der Liste setzen
export function SurveyList() {
  const [surveys, setSurveys] = useState(initialSurveys);

  // useEffect(() => {
  //   // TODO: Daten aus der Datenbank laden
  //   // const fetchData = async () => {
  //   //   const surveyData = await getSurveys();
  //   //   setSurveys(surveyData);
  //   // };
  //   // fetchData();
  // }, []);


  return (
    
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="font-headline"></CardTitle>
        <CardDescription>
          Wähle eine Aktivität aus, um zu beginnen oder fortzufahren.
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
              {/*  <ProgressBar value={survey.progress} className="h-2" />*/}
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
  );
}
