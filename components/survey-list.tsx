
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  } from './ui/card';
import { Button } from './ui/button';
import Link from 'next/link';
import { ListChecks, ClipboardList, Clock10Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import TaskManager from './taskmanager'; 

const initialSurveys: SurveyWithHref[] = []; 

type SurveyWithHref = {
    id: number;
    survey_name: string;
    description?: string;
    created_at?: Date;
    active?: number;
    code: number;
    progress?: number | null;
    href: string; 
};

export function SurveyList() {
  // const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;//process.env.NEXT_PUBLIC_ROOT_URL
  const [surveys, setSurveys] = useState<SurveyWithHref[]>(initialSurveys);
  
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`/paola/api/survey/all`);
                if (!response.ok) {
                    throw new Error(`API call failed with status: ${response.status}`);
                }
                const fetchedSurveys = await response.json();
                const surveysWithLinks: SurveyWithHref[] = fetchedSurveys.map((survey: any) => ({
                    id: survey.id,
                    survey_name: survey.survey_name,
                    description: survey.description,
                    code: survey.code,
                    href: `/survey/${survey.id}`
                }));
                setSurveys(surveysWithLinks);
            } catch (error) {
                console.error("Fehler beim Laden der Umfragen:", error);
                setSurveys([]); 
            }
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
              <div className="w-full sm:w-48"> <p className="mt-1 text-xs text-muted-foreground">{survey.description}</p>
                {/*(survey.progress !== null && survey.progress !== undefined) &&
                 (<p className="mt-1 text-xs text-muted-foreground">
                   {survey.description}</p>)*/}
                
              </div>
              <Button asChild variant="outline" size="sm" className="card-content w-full sm:w-auto">
                <Link href={survey.href}>Starten</Link>
              </Button>
            </div>
          ))}
          
          <div className="card flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <ClipboardList className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1 sm:hidden">
                  <p className="font-medium">Offene Fragen</p>
                </div>
              </div>
<div className="w-full sm:w-48"> <p className="mt-1 text-xs text-muted-foreground">Notieren Sie unklare Themen und offene Frage als Erinnerung für sich. Die Fragen werden auch den Lehrenden bereitgestellt, um die Lehre anzupassen.</p>
         </div>     
            <Button asChild variant="outline" size="sm" className="card-content w-full sm:w-auto">
                <Link href={'/tasks'}>Eintragen</Link>
            </Button>
            </div>

            {/*
                   <div className="card flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center">
              
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Clock10Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1 sm:hidden">
                  <p className="font-medium">Lernaktivitäten/Übungsblatt</p>
                </div>
              </div>

            <Button asChild variant="outline" size="sm" className="card-content w-full sm:w-auto">
                <Link href={'/self_assessment/sheet/1'}>Eintragen</Link>
            </Button>
            </div>*/}
{/*}
            <div className="card flex-col items-start gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Clock10Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1 sm:hidden">
                  <p className="font-medium">Lernaktivitäten</p>
                </div>
              </div>

            <Button asChild variant="outline" size="sm" className="card-content w-full sm:w-auto">
                <Link href={'/self_assessment/sheet/3'}>Eintragen</Link>
            </Button>
            </div> */}
        </div>
        
  );
}
// ToDo Lernzeit auf aktuelles Übungsblatt eintragen