"use client";

import Head from "next/head";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { NotifBar } from "../components/notificationbar";
import { SurveyList } from "../components/survey-list";
import { useTranslation } from "../hooks/useTranslation";
import AnalysisCard from "../components/analysis-card";
import { GoalsCard } from "../components/goals-card";
import { PublicQuestionCard } from "../components/public-question-card";
import { useCourse } from "../contexts/CourseContext";

export default function Home() {
  const { t } = useTranslation(); // Hier holst du dir die Übersetzungen
  const [name, setName] = useState("Nutzer");
  const [loading, setLoading] = useState(true);
  const { selectedRole, loading: coursesLoading } = useCourse();

  // Rolle im aktiv gewählten Kurs bestimmt die Ansicht (Tutor vs. Student)
  const isTutor = selectedRole === "tutor" || selectedRole === "prof";

  useEffect(() => {
    async function fetchUserData() {
      try {
        setLoading(true);
        const response = await fetch("/paola/api/user/get");
        if (response.ok) {
          const data = await response.json();

          // Name setzen: localStorage hat Vorrang, sonst DB-Wert
          const savedName = localStorage.getItem("userName");
          // data.user kann null sein (API antwortet auch ohne erkannten Nutzer mit 200)
          setName(savedName || data.user?.nickname || "Nutzer");
        }
      } catch (error) {
        console.error("Fehler beim Laden der User-Daten:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, []);

  // Während des Ladens eine einfache Nachricht anzeigen
  if (loading || coursesLoading)
    return (
      <div className="min-h-screen flex items-center justify-center italic text-gray-500">{t.loadingDashboard}</div>
    );

  return (
    <div className="min-h-screen flex flex-col justify-top items-center p-4">
      <Head>
        <title>{t.titelTool}</title>
        <link rel="icon" href="/paola/favicon.ico" />
      </Head>

      <div className="w-full max-w-5xl min-w-0 mx-auto">
        <h1 className="text-lg font-bold w-full flex-col p-4">
          {t.welcome}, {name}!
        </h1>
        <div className="notif-bar">
          <NotifBar />
        </div>

        {/* Bedingte Anzeige basierend auf der Rolle im aktiv gewählten Kurs.
            Die Lern-/Analyse-Karten sind nur für die Studenten-Ansicht sichtbar. */}
        {isTutor ? (
          /* --- TUTOR ANSICHT --- */
          <Card className="border-greeen-200 bg-green-50/30">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-green-800">{t.tutorTitle}</CardTitle>
              <CardDescription className="text-center">{t.tutorTitleDesc}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid grid-cols-1 gap-4">
                <Link
                  href="/tutor"
                  className="p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition flex flex-col items-center"
                >
                  <span className="font-bold text-green-600">{t.lastSurveyResults}</span>
                  <span className="text-xs text-gray-500 text-center">{t.viewLastResults}</span>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* --- STUDENTEN ANSICHT (Dein Original) --- */
          <>
            <div className="analysis-card">
              <AnalysisCard />
            </div>

            <GoalsCard />

            <PublicQuestionCard />

            <Card>
              <CardHeader>
                <CardTitle className="col-span-3 text-2xl text-center gap-y-4">{t.tasks}</CardTitle>
                <CardDescription className="text-center gap-y-4"> {t.tasksDesc}</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="survey-list">
                  <SurveyList />
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
