
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  } from './ui/card';
import { Button } from './ui/button';
import Link from 'next/link';
import { ListChecks, QrCodeIcon, Rocket } from 'lucide-react';
import { useEffect, useState } from 'react';
import axios from 'axios'; // Import für den API-Aufruf
import { useTranslation } from '../hooks/useTranslation';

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
  const { t } = useTranslation(); 
  // const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;//process.env.NEXT_PUBLIC_ROOT_URL
  const [surveys, setSurveys] = useState<SurveyWithHref[]>(initialSurveys);
  // const [lernzielSurvey, setLernzielSurvey] = useState<SurveyWithHref | undefined>(undefined);
// States für das Lernziel
  const [lernzielSurvey, setLernzielSurvey] = useState<SurveyWithHref | undefined>(undefined);
  const [extractedLernziel, setExtractedLernziel] = useState<string | null>(null);
  const [isLoadingAnswer, setIsLoadingAnswer] = useState<boolean>(true);
  // --- Funktion zum Abrufen und Parsen der Benutzerantworten ---

 
    const fetchUserAnswer = async (surveyId: number) => {
        setIsLoadingAnswer(true);
        setExtractedLernziel(null); // Reset
        console.log("Fetching user answer for survey ID:", surveyId);
        try {
            // Ruft die letzte gespeicherte Antwort-JSON für die Survey ID ab
            // Annahme: Backend-Endpunkt ist /paola/api/survey/showLatestResults?survey_id=ID
            const answerResponse = await axios.get(`/paola/api/survey/showLatestResults?survey_id=${surveyId}`); //
          
            // Die Backend-Antwort sollte { results_json: "...", submitted_at: "..." } enthalten
            const rawAnswer = answerResponse.data;
        
            if (rawAnswer && rawAnswer.results_json) {
                
                const parsedJson = rawAnswer.results_json;

                // 2. Den Wert des Schlüssels "Lernziel" extrahieren
                const lernzielText = parsedJson["Lernziel"];
                
                if (typeof lernzielText === 'string') {
                    setExtractedLernziel(lernzielText); // Speichert den reinen Text
                } else if (lernzielText !== undefined) {
                    // Fallback, falls der Wert kein einfacher String ist
                    setExtractedLernziel(JSON.stringify(lernzielText, null, 2));
                }
            }
                  console.log("Raw answer data:", rawAnswer.results_json);
        } catch (error) {
            // console.error("Fehler beim Abrufen der Benutzerantwort:", error);
            // 404 bedeutet oft: keine Antwort gefunden. Wir setzen den Text auf null.
            console.warn(`Fehler beim Abrufen der Lernziel-Antwort für ID ${surveyId}. Bisher keine Daten enthalten.`, error);
           // setExtractedLernziel("Kein Lernziel gefunden.");
        } finally {
            setIsLoadingAnswer(false);
        }
        // console.log('isLoadingAnswer HALLO :', extractedLernziel);
    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`/paola/api/survey/all`);
                if (!response.ok) {
                    //  leere Liste statt Fehler
                    console.warn(`Umfragen konnten nicht geladen werden (Status ${response.status}).`);
                    setSurveys([]);
                    setIsLoadingAnswer(false);
                    return;
                }
                const fetchedSurveys = await response.json();
                const surveysWithLinks: SurveyWithHref[] = fetchedSurveys.map((survey: any) => ({
                    id: survey.id,
                    survey_name: survey.survey_name,
                    description: survey.description,
                    code: survey.code,
                    href: `/survey/${survey.id}`
                }));
                // Sucht speziell nach der "Lernziel"-Survey
                const lernziel = surveysWithLinks.find(
                    (survey) => survey.survey_name === "Lernziel"
                );

               if (lernziel) {
                    setLernzielSurvey(lernziel);
                    if (!lernziel.id) {
                        console.error("❌ FEHLER: Lernziel-Survey gefunden, aber ID fehlt:", lernziel);
                        setIsLoadingAnswer(false);
                        return;
                    }
                    // 1. Antwort abrufen, sobald die ID bekannt ist
                    await fetchUserAnswer(lernziel.id); 
                    // Die Lernziel-Survey aus der Hauptliste entfernen (optional, je nach gewünschtem Layout)
                    const otherSurveys = surveysWithLinks.filter(
                        (survey) => survey.survey_name !== "Lernziel"
                    );
                    setSurveys(otherSurveys);
                } else {
                    setSurveys(surveysWithLinks);
                    setIsLoadingAnswer(false); // Fertig, da keine Lernziel-Survey gefunden wurde
                }
              } catch (error) {
                console.error("Fehler beim Laden der Umfragen:", error);
                setSurveys([]); 
            }
        };
        
        fetchData();

    }, []); 
console.log("Lernziel Survey Hallo :",  !isLoadingAnswer, !(!lernzielSurvey) , !extractedLernziel);
  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "1.5rem",
    alignItems: "stretch",
  } as const;

  return (
    <div className="space-y-6">
      {/* 1. Ladezustand anzeigen */}
      {isLoadingAnswer && lernzielSurvey && (
        <p className="text-center text-sm text-gray-500">{t.learningGoalLoading}</p>
      )}

      {/* 2. Ausgabe des extrahierten Textes, falls vorhanden (Antwort gegeben) */}
      {!isLoadingAnswer && extractedLernziel && lernzielSurvey && (
        <Card className="bg-yellow-50 border-yellow-500 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg text-yellow-800 flex items-center gap-2">
              <Rocket className="h-5 w-5" />
              {t.learningGoalTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 flex justify-between items-center">
            <p className="text-base text-gray-700 p-3 border rounded-md bg-white whitespace-pre-wrap max-w-full sm:max-w-[70%]">
              {extractedLernziel}
            </p>
            <Link href={lernzielSurvey.href} passHref>
              <Button variant="outline" size="sm" className="ml-4 flex-shrink-0">
                {t.learningGoalNew}
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* 3. Grid mit allen Aktions-Karten */}
      <div style={gridStyle}>
        {/* Lernziel-Survey ohne Antwort */}
        {!isLoadingAnswer && lernzielSurvey && !extractedLernziel && (
          <Card className="flex h-full flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Rocket className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{lernzielSurvey.survey_name}</CardTitle>
              </div>
              <CardDescription>{lernzielSurvey.description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto pt-4">
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href={lernzielSurvey.href}>{t.start}</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {surveys.map((survey: any) => (
          <Card key={survey.id} className="flex h-full flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-3">
                  <ListChecks className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{survey.survey_name}</CardTitle>
              </div>
              <CardDescription>{survey.description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto pt-4">
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href={survey.href}>{t.start}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}

        <Card className="flex h-full flex-col">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-3">
                <QrCodeIcon className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">{t.inputQRTitle}</CardTitle>
            </div>
            <CardDescription>{t.inputQRDesc}</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto pt-4">
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href={'/input_qr'}>{t.inputCQRcode}</Link>
            </Button>
          </CardContent>
        </Card>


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
        </div>
  );
}
// ToDo Lernzeit auf aktuelles Übungsblatt eintragen
