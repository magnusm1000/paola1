"use client";

import { Model } from "survey-core";
import { Survey } from "survey-react-ui";
import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Layout from "../../components/Layout";
// import { headers } from 'next/headers';

interface SurveyData {
    id: number;
    survey_id: number;
    survey_name: string;
    description?: string;
    question_json: any[];
}

function SurveyPage() {
    const router = useRouter();
    const pathname = usePathname();
    const surveyId = pathname?.split("/").pop();

    const [surveyModel, setSurveyModel] = useState<Model | null>(null);
    const [loading, setLoading] = useState(true);
    //console.log("testausgabe SurveyID:", surveyId)
    useEffect(() => {
        if (!surveyId) return;

        const fetchSurvey = async () => {
            setLoading(true);
            try {
                // ... (API-Aufruf-Code bleibt unverändert) ...
                const res = await fetch(`/paola/api/survey/${surveyId}`, {
                    method: "GET",
                    credentials: "include",
                });
                console.log("RES Status:", res.status);
                if (!res.ok) {
                    const errorText = await res.text();
                    console.error("Fehler-Antworttext:", errorText);
                    throw new Error(
                        `Umfrage konnte nicht geladen werden. Status: ${res.status}`,
                    );
                }
                const data: SurveyData = await res.json();
                /*
       // 1. Die Frage-Daten aus der Antwort extrahieren
       const questionContainers = data.question_json ?? [];

       // 2. WICHTIG: Die JSON-Strings parsen, um ein Array von Frage-Objekten zu erhalten
       const questions = questionContainers
         .map(container => {
           try {
             // 'container' ist ein Objekt wie { question_json: '{"type":"comment", ...}' }
             return JSON.parse(container.question_json); // <-- Hier parsen!
           } catch (e) {
             console.error("Fehler beim Parsen einer Frage-JSON:", e, container);
             return null; // Ungültige Fragen überspringen
           }
         })
         .filter(q => q !== null); // Ungültige (null) Fragen entfernen*/

                // 1. Die Frage-Daten aus der Antwort extrahieren //GEMINI Lösung!
                const questionContainers = data.question_json ?? []; // questionContainers ist Array<string>

                // 2. WICHTIG: Die JSON-Strings direkt parsen, da questionContainers bereits die Strings enthält
                const questions = questionContainers
                    .map((questionString) => {
                        // Verwende questionString, da es bereits der JSON-String ist
                        try {
                            // Jetzt parsen wir DIREKT den String, nicht eine Property des Strings
                            return JSON.parse(questionString);
                        } catch (e) {
                            console.error(
                                "Fehler beim Parsen einer Frage-JSON:",
                                e,
                                questionString,
                            );
                            return null;
                        }
                    })
                    .filter((q) => q !== null);

                const surveyJSON = {
                    title: data.survey_name,
                    description: data.description ?? "",
                    // 3. Das geparste Fragen-Array in die 'pages' Struktur einfügen
                    pages: questions.map((questionObject, idx) => ({
                        name: `page${idx + 1}`,
                        elements: [questionObject], // questionObject ist jetzt ein geparstes JS-Objekt
                    })),
                    showQuestionNumbers: "off",
                    pageNextText: "Weiter",
                    pagePrevText: "Zurück",
                    completeText: "Umfrage abschließen",
                };

                setSurveyModel(new Model(surveyJSON));
            } catch (e) {
                console.error("Fehler beim Laden der Umfrage!", e);
                setSurveyModel(null);
            } finally {
                setLoading(false);
            }
        };

        fetchSurvey();
    }, [surveyId]);

    const handleSurveyComplete = useCallback(
        async (sender: any) => {
            try {
                await fetch("/paola/api/survey/submit", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({
                        survey_id: surveyId,
                        answers: sender.data,
                    }),
                });
                alert(
                    "Vielen Dank für die Teilnahme!\nDie Ergebnisse wurden erfolgreich übermittelt.",
                );
                router.push("/");
            } catch {
                alert(
                    "Ein Fehler ist aufgetreten. Bitte später erneut versuchen.",
                );
            }
        },
        [router, surveyId],
    );

    useEffect(() => {
        if (surveyModel) surveyModel.onComplete.add(handleSurveyComplete);
    }, [surveyModel, handleSurveyComplete]);

    if (loading)
        return (
            <Layout>
                <p className="p-4">Umfrage wird geladen...</p>
            </Layout>
        );

    if (!surveyModel)
        return (
            <Layout>
                <div className="p-4">
                    <p>Keine Umfrage oder Fragen gefunden.</p>
                    <button onClick={() => router.push("/")}>
                        Zurück zur Startseite
                    </button>
                </div>
            </Layout>
        );

    return (
        <Layout>
            <div className="container">
                <Survey model={surveyModel} />
            </div>
        </Layout>
    );
}

export default SurveyPage;

/*
'use client';

import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Layout from '../../components/Layout';
import dynamic from 'next/dynamic';

const SurveyComponent = dynamic(() => import("../../components/Survey"), { ssr: false });

interface SurveyData {
  id: number;
  survey_name: string;
  description?: string;
  question_json: any[];
}

function SurveyPage() {
  const router = useRouter();
  const pathname = usePathname();
  const surveyId = pathname?.split('/').pop();
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;//process.env.NEXT_PUBLIC_ROOT_URL
 
  const [surveyModel, setSurveyModel] = useState<Model | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSurveyComponentValid, setIsSurveyComponentValid] = useState(true);
 console.log("Testzugriff paola surveyid:", surveyId, isSurveyComponentValid)
 console.log("FETCH URL:", `/paola/api/survey/${surveyId}`);
  useEffect(() => {
    if (!surveyId || !isSurveyComponentValid) return;

    const fetchSurvey = async () => {
      setLoading(true);
      try {
        console.log("Testzugriff paola survey1")
        const res = await fetch(`/paola/api/survey/${surveyId}`);

        if (!res.ok) throw new Error('Umfrage konnte nicht geladen werden');
        const data: SurveyData = await res.json();
const parsedQuestions = data.question_json
    ?.map(qString => {
        try {
            // WICHTIG: Den JSON-String in ein Objekt parsen
            return JSON.parse(qString);
        } catch (e) {
            console.error('Fehler beim Parsen einer Frage-JSON:', qString, e);
            return null; // Ungültige Fragen ignorieren
        }
    })
    .filter(q => q !== null); // Ungültige oder leere Einträge entfernen

// NEUER SCHRITT 2: Die Seitenstruktur erstellen
// Wir verwenden map über das *geparste* Array, und jede geparste Frage bekommt eine eigene Seite
const surveyJSON = {
    title: data.survey_name,
    description: data.description ?? '',
    // Jede Frage in parsedQuestions wird eine eigene Seite.
    pages: parsedQuestions?.map((questionObject, idx) => ({
        name: `page${idx + 1}`,
        elements: [questionObject], // Das geparste Objekt als Element der Seite
    })) ?? [],
    
    // ... restliche Einstellungen bleiben gleich
    showQuestionNumbers: 'off',
    pageNextText: 'Weiter',
    pagePrevText: 'Zurück',
    completeText: 'Umfrage abschließen',
};

        const model = new Model(surveyJSON);
        setSurveyModel(model);
        } catch (error) {
        console.error('Fehler beim Laden der Umfrage:', error);
        setSurveyModel(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSurvey();
  }, [surveyId, isSurveyComponentValid]);


  const handleSurveyComplete = useCallback(
    async (sender: any) => {
      console.log('Survey results:', sender.data);
      try {
        const response = await fetch('/paola/api/survey/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            surveyId: surveyId,
            answers: sender.data,
          }),
        });
        const result = await response.json();
        console.log('API Response:', result);
        alert('Vielen Dank für die Teilnahme!\nDie Ergebnisse wurden erfolgreich übermittelt.');
        router.push('/');
      } catch (error) {
        console.error('Fehler beim Senden der Umfragedaten:', error);
        alert('Ein Fehler ist aufgetreten. Bitte später erneut versuchen.');
      }
    },
    [router, surveyId]
  );

  useEffect(() => {
    if (surveyModel) {
      surveyModel.onComplete.add(handleSurveyComplete);
    }
  }, [surveyModel, handleSurveyComplete]);

  // Erst SurveyComponent zur Validierung anzeigen
  if (!isSurveyComponentValid)
    {
    return (
      <Layout>
        <div className="mt-6">
          <SurveyComponent onValidation={(isValid: boolean) => setIsSurveyComponentValid(isValid)} />
        </div>
      </Layout>
    );
  }

  if (loading) return <Layout><p className="p-4">Umfrage wird noch geladen...</p></Layout>;
  if (!surveyModel)
    return (
      <Layout>
        <div className="p-4">
          <p>Keine Umfrage oder Fragen gefunden.</p>
          <button onClick={() => router.push('/')}>Zurück zur Startseite</button>
        </div>
      </Layout>
    );

  return (
    <Layout>
      <div className="container">
        <Survey model={surveyModel} />
      </div>
    </Layout>
  );
}

export default SurveyPage;
*/

