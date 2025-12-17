'use client';

import Head from "next/head";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { NotifBar } from '../components/notificationbar';
import { SurveyList } from '../components/survey-list';
import { useTranslation } from '../hooks/useTranslation';

export default function Home() {
  const { t } = useTranslation(); // Hier holst du dir die Übersetzungen
  const [name, setName] = useState('Nutzer');
  // 1. State für den Rollen-Check hinzufügen
  const [isTutor, setIsTutor] = useState(false);
  const [loading, setLoading] = useState(true);
const [tutorTasks, setTutorTasks] = useState([]);

useEffect(() => {
    async function loadTasks() {
        const res = await fetch('/paola/api/tutor/getTutorTasks');
        const data = await res.json();
        if (data.survey_tasks) {
            setTutorTasks(data.survey_tasks);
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
          const tutorStatus = !!data.user.is_tutor;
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
  if (loading) return <div className="min-h-screen flex items-center justify-center italic text-gray-500">Lade Dashboard...</div>;

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4">
      <Head>
        <title>Paola-DEVELOPMENT</title>
        <link rel="icon" href="/paola/favicon.ico" />
      </Head>

      <div className="w-full max-w-5xl mx-auto">
        <h1 className="text-lg font-bold w-full flex-col p-4">{t.welcome}, {name}!</h1>
        <NotifBar />

        {/* 3. Bedingte Anzeige basierend auf isTutor */}
        {isTutor ? (
          /* --- TUTOR ANSICHT --- */
          <Card className="border-blue-200 bg-blue-50/30">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-blue-800">{t.tutorTitle}</CardTitle>
              <CardDescription className="text-center">
                Verwalten Sie Ihre aktiven Umfragen und werten Sie die Ergebnisse Ihrer Studierenden aus.
              </CardDescription>
            </CardHeader>
<CardContent className="grid gap-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <Link href="/tutor" className="p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition flex flex-col items-center">
      <span className="font-bold text-blue-600">Letzte Umfrage-Ergebnisse</span>
      <span className="text-xs text-gray-500 text-center">Statistiken und Diagramme einsehen</span>
    </Link>
    <Link href="/tasks" className="p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition flex flex-col items-center">
      <span className="font-bold text-blue-600">Überarbeitung</span>
      <span className="text-xs text-gray-500 text-center">Vorschläge für neue Features</span>
    </Link>
  </div>

  <div className="mt-4 border-t pt-4">
    <h4 className="text-sm font-semibold mb-3">Aktuelle Fragen Ihrer Studierenden:</h4>
    
    <div className="space-y-3">
      {tutorTasks.length > 0 ? (
        tutorTasks.map((task: any, index: number) => (
          <div key={task.task_id || index} className="rounded hover:bg-gray-50 transition">
            <p className="text-sm italic text-gray-700">
              {task.text}
            </p>
            <p className="text-xs text-gray-400">
              Erstellt am {new Date(task.created_at).toLocaleDateString('de-DE')}
            </p>
          </div>
        ))
      ) : (
        <p className="text-sm text-gray-500 italic">Momentan liegen keine Fragen vor.</p>
      )}
    </div>
  </div> 
</CardContent>
          </Card>
        ) : (
          /* --- STUDENTEN ANSICHT (Dein Original) --- */
          <Card>
            <CardHeader>
              <CardTitle className="col-span-3 text-2xl text-center gap-y-4">Aufgaben der aktuellen Woche!</CardTitle>
              <CardDescription className="text-center gap-y-4">
                Hier finden Sie einen Überblick über aktuelle Aktivitäten. Notieren Sie ihre Lernaktivitäten, um einen Überblick zu erhalten.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <SurveyList />
              <div className="h-4"></div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}