'use client';

import Head from "next/head";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { NotifBar } from '../components/notificationbar';
import { SurveyList } from '../components/survey-list';
import { useTranslation } from '../hooks/useTranslation';
import AnalysisCard from "../components/analysis-card";
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';

export default function Home() {
  const { t } = useTranslation(); // Hier holst du dir die Übersetzungen
  const [name, setName] = useState('Nutzer');
  // 1. State für den Rollen-Check hinzufügen
  const [isTutor, setIsTutor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tutorTasks, setTutorTasks] = useState([]);
  const [runTour, setRunTour] = useState(false); // fuer react joyride

  // TODO uebersetzungen einbauen
  const steps: Step[] = [
    {
      target: '.notif-bar',
      content: 'Hier siehst du wichtige Benachrichtigungen.',
      disableBeacon: true,
    },
    {
      target: '.analysis-card',
      content: 'Deine Lernfortschritts-Analyse findest du hier.',
    },
    {
      target: '.survey-list',
      content: 'Hier sind deine aktuellen Aufgaben aufgelistet.',
    },
  ];

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setRunTour(false);
    }
  };

  useEffect(() => {
    // tour sollte nur starten wenn noch nie abgeschlossen
    const tourCompleted = localStorage.getItem('tourCompleted');
    if (!tourCompleted) {
      setRunTour(true);
    }
  }, []);

  useEffect(() => {
    async function loadTasks() {
      try {
        const res = await fetch('/paola/api/tutor/getTutorTasks');

        // 1. Falls der Server einen Fehler meldet (z.B. 401 oder 500)
        if (!res.ok) {
          console.warn("Server antwortete mit Fehler:", res.status);
          setTutorTasks([]);
          return; // Abbrechen
        }

        const data = await res.json();

        // 2. Prüfen, ob survey_tasks existiert und ob es leer ist
        if (!data || !data.survey_tasks || data.survey_tasks.length === 0) {
          console.log("Keine Aufgaben für diesen Tutor gefunden.");
          setTutorTasks([]); // State auf leere Liste setzen
          return; // Abbrechen
        }

        // 3. Nur wenn Daten vorhanden sind, den State füllen
        setTutorTasks(data.survey_tasks);

      } catch (error) {
        // 4. Falls die Netzwerkverbindung fehlschlägt
        console.error("Netzwerkfehler beim Laden der Tutor-Tasks:", error);
        setTutorTasks([]);
      }
    }

    loadTasks();
  }, []);

  useEffect(() => {
    async function fetchUserData() {
      try {
        setLoading(true);
        const response = await fetch('/paola/api/user/get');
        if (response.ok) {
          const data = await response.json();

          // Name setzen
          setName(data.user.nickname || 'Nutzer');

          // 2. Rolle setzen (is_tutor kommt aus deinem API-User-Objekt)
          // const tutorStatus = !!data.user.is_tutor;
          const tutorStatus = false;
          setIsTutor(tutorStatus);

          localStorage.setItem('userName', data.user.nickname);
          localStorage.setItem('isTutor', String(tutorStatus));
        }
      } catch (error) {
        console.error('Fehler beim Laden der User-Daten:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, []);

  // Während des Ladens eine einfache Nachricht anzeigen
  if (loading) return <div className="min-h-screen flex items-center justify-center italic text-gray-500">{t.loadingDashboard}</div>;

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4">
      <Head>
        <title>{t.titelTool}</title>
        <link rel="icon" href="/paola/favicon.ico" />
      </Head>

      <div className="w-full max-w-5xl mx-auto">
        <h1 className="text-lg font-bold w-full flex-col p-4">{t.welcome}, {name}!</h1>
        <div className="notif-bar">
            <NotifBar />
        </div>
        <div className="analysis-card">

        </div>

        {/* 3. Bedingte Anzeige basierend auf isTutor */}
        {isTutor ? (
          /* --- TUTOR ANSICHT --- */
          <Card className="border-blue-200 bg-blue-50/30">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-blue-800">{t.tutorTitle}</CardTitle>
              <CardDescription className="text-center">
                {t.tutorTitleDesc}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link href="/tutor" className="p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition flex flex-col items-center">
                  <span className="font-bold text-blue-600">{t.lastSurveyResults}</span>
                  <span className="text-xs text-gray-500 text-center">{t.viewLastResults}</span>
                </Link>
                <Link href="/tasks" className="p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition flex flex-col items-center">
                  <span className="font-bold text-blue-600">{t.revision}</span>
                  <span className="text-xs text-gray-500 text-center">{t.revisionDesc}</span>
                </Link>
              </div>

              <div className="mt-4 border-t pt-4">
                <h4 className="text-sm font-semibold mb-3">{t.studentQuestions}</h4>

                <div className="space-y-3">
                  {tutorTasks.length > 0 ? (
                    tutorTasks.map((task: any, index: number) => (
                      <div key={task.task_id || index} className="rounded hover:bg-gray-50 transition">
                        <p className="text-sm italic text-gray-700">
                          {task.text}
                        </p>
                        <p className="text-xs text-gray-400">
                          {t.createdAt} {new Date(task.created_at).toLocaleDateString('de-DE')}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 italic">{t.noQuestions}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* --- STUDENTEN ANSICHT (Dein Original) --- */


          <Card>
            <CardHeader>
              <CardTitle className="col-span-3 text-2xl text-center gap-y-4">{t.tasks}</CardTitle>
              <CardDescription className="text-center gap-y-4"> {t.tasksDesc}</CardDescription>
            </CardHeader>

            <CardContent className="grid gap-6">

            <div className="survey-list">
              <SurveyList />
            </div>

              <div className="h-4"></div>

            </CardContent>

          </Card>

        )}
      </div>

        {/*TODO hier modulare uebersetzungen mit einbauen von translations fuer locale */}
        <Joyride
            steps={steps}
            run={runTour}
            continuous
            showSkipButton
            showProgress
            callback={handleJoyrideCallback}
            styles={{
            options: {
                primaryColor: '#3b82f6', // Match your blue theme
            },
            }}
            locale={{
                back: 'Zurück',
                close: 'Schließen',
                last: 'Fertig',
                next: 'Weiter',
                skip: 'Überspringen',
            }}
        />

    </div>
  );
}
