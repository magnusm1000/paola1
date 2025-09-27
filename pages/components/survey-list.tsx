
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
import TaskManager from '../components/taskmanager'; // Passe den Pfad an
import { getSurveys} from '../api/survey/getSurveyName';

// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getSurveys } from '@/services/surveyService';

const initialSurveys = [
  { id: 1, survey_name: 'Aktuelles Übungsblatt', code: 1 }, // href: '/api/survey/questions?name=Aktuelles%20Übungsblatt' },)
////  { id: '3', title: 'Reflexionsfragen', href: '#' }
 // { id: '4', title: 'Offene Fragen', progress: 25, href: '/api/survey/questions?name=offeneFrage' },
];

// ToDo: Falls 100% erreicht, ausblenden und ans Ende der Liste setzen
export async function SurveyList() {
  //let [surveys,setSurveys] = useState(initialSurveys);
  const [surveys, setSurveys] = useState(initialSurveys);
 useEffect(() => {
   const fetchData = async () => {
   const surveys = await getSurveys();
   console.log("Geladene Umfragen:", surveys);
   setSurveys(surveys);
  };
 fetchData();
   }, []);


  return (
    
 
            <div className="grid space-y-4">
          {surveys.map((survey: any) => (
            <div
              key={survey.id}
              className="card flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <ListChecks className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1 sm:hidden">
                  <p className="font-medium">{survey.survey_name}</p>
                </div>
              </div>
              <div className="w-full sm:w-48">
              {/*  <ProgressBar value={survey.progress} className="h-2" />*/}
                {(survey.progress !== null && survey.progress !== undefined) &&
                 (<p className="mt-1 text-xs text-muted-foreground">
                   {survey.progress}% abgeschlossen</p>)}
                
              </div>
              <Button asChild variant="outline" size="sm" className="card-content w-full sm:w-auto">
                <Link href={survey.href}>Starten</Link>
              </Button>
            </div>
          ))}
          <TaskManager />
        </div>
  );
}
