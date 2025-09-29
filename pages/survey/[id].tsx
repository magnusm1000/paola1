// pages/survey/[id].tsx
'use client';

import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import Layout from '../components/Layout';

interface SurveyData {
  id: number;
  survey_name: string;
  description?: string;
  questions: any[];
}

export default function SurveyPage() {
  const router = useRouter();
  const pathname = usePathname(); // z.B. "/survey/1"
  const surveyId = pathname?.split('/').pop(); // Extrahiere die ID

  const [surveyModel, setSurveyModel] = useState<Model | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!surveyId) return;

    const fetchSurvey = async () => {
      setLoading(true);
      try {
        console.log("Fetching survey with ID:", surveyId);
        const res = await fetch(`/api/survey/${surveyId}`);


      
        if (!res.ok) throw new Error('Umfrage konnte nicht geladen werden');
        const data: SurveyData = await res.json();

        const surveyJSON = {
          title: data.survey_name,
          description: data.description ?? '',
          pages: data.questions?.map((q, idx) => ({
            name: `page${idx + 1}`,
            elements: data.questions[idx] ? [data.questions[idx]] : [],
          })) ?? [],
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
  }, [surveyId]);

  // Callback beim Abschließen der Umfrage
  const handleSurveyComplete = useCallback(
    async (sender: any) => {
      console.log('Survey results:', sender.data);
      try {
        const response = await fetch('/api/survey/submit', {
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

  if (loading) return <Layout><p className="p-4">Lade Umfrage...</p></Layout>;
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
