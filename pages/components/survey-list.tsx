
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
import { getSurveys} from '../api/survey/getSurvey';
import { describe } from 'node:test';

// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getSurveys } from '@/services/surveyService';

/*const initialSurveys = [
  { id: 1, 
    survey_name: 'Aktuelles Übungsblatt', 
    description: 'Feedback zum aktuellen Übungsblatt', 
    progress: 0, 
    created_at: new Date(), 
    active: 1,
    code: 111111 ,href: '#' }, // href: '/api/survey/questions?name=Aktuelles%20Übungsblatt' },)
////  { id: '3', title: 'Reflexionsfragen', href: '#' }
 // { id: '4', title: 'Offene Fragen', progress: 25, href: '/api/survey/questions?name=offeneFrage' },
];*/
const initialSurveys: SurveyWithHref[] = []; 

type SurveyWithHref = {
    id: number;
    survey_name: string;
    description?: string;
    created_at?: Date;
    active?: number;
    code: number;
    progress?: number | null;
    href: string; // Das fehlende Feld
};

// ToDo: Falls 100% erreicht, ausblenden und ans Ende der Liste setzen
export function SurveyList() {
  const [surveys, setSurveys] = useState<SurveyWithHref[]>(initialSurveys);
  //let [surveys,setSurveys] = useState(initialSurveys);
  // const [surveys, setSurveys] = useState(initialSurveys);
  
    useEffect(() => {
        // 1. Interne, asynchrone Funktion definieren
        const fetchData = async () => {
            try {
                // 2. 'await' innerhalb dieser internen Funktion verwenden
               
               let fetchedSurveys = [
  { id: 1, 
    survey_name: 'Aktuelles Übungsblatt', 
   
    code: 111111}, { id: 2, 
    survey_name: 'Aktuelles Übungsblatt', 
    description: 'Feedback zum aktuellen Übungsblatt', 
    code: 111111}]
                console.log("Rohdaten der Umfragen:", fetchedSurveys);
                const surveysWithLinks: SurveyWithHref[] = fetchedSurveys.map(survey => ({
                    // Alle benötigten Felder aus der DB kopieren
                    id: survey.id,
                    survey_name: survey.survey_name, 
                    description: survey.description,
                    code: survey.code,
                    // NEU: Konvertierung des Datums-Strings in ein Date-Objekt,
                    // um den Typenkonflikt zu lösen.
                    //created_at: survey.created_at ? new Date(survey.created_at) : undefined,

                    // Beispiel: Erstellen eines Pfads basierend auf der ID oder dem Namen
                    href: '/surveys/api/${fetchedSurveys.id}' //`/surveys/${survey.id}` // Oder: `/surveys/${survey.survey_name}`
                }));
                console.log("Geladene Umfragen:", surveysWithLinks);
                
                // 3. State mit den geladenen Daten aktualisieren
                setSurveys(surveysWithLinks);

            } catch (error) {
                console.error("Fehler beim Laden der Umfragen:", error);
                // Optional: Fehlerstatus setzen
            }
        };
        
        // 4. Die asynchrone Funktion sofort aufrufen
        fetchData();

    }, []); 

 //useEffect(() => {
 //  const fetchData = async () => {
 //  const surveys = await getSurveys();
 //console.log("Geladene Umfragen:", surveys);
 //  setSurveys(surveys);
 // };
 // fetchData();
 // }, []);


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
