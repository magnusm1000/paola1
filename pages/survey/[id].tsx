'use client';

import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Layout from '../components/Layout';
import dynamic from 'next/dynamic';

const SurveyComponent = dynamic(() => import("../components/Survey"), { ssr: false });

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

  const [surveyModel, setSurveyModel] = useState<Model | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSurveyComponentValid, setIsSurveyComponentValid] = useState(false);

  useEffect(() => {
    if (!surveyId || !isSurveyComponentValid) return;

    const fetchSurvey = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/survey/${surveyId}`);
        console.log("Test", surveyId )
        if (!res.ok) throw new Error('Umfrage konnte nicht geladen werden');
        const data: SurveyData = await res.json();

        const surveyJSON = {
          title: data.survey_name,
          description: data.description ?? '',
          pages: data.question_json?.map((q, idx) => ({
            name: `page${idx + 1}`,
            elements: data.question_json[idx] ? [data.question_json[idx]] : [],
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
  }, [surveyId, isSurveyComponentValid]);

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

  // Erst SurveyComponent zur Validierung anzeigen
  if (!isSurveyComponentValid) {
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
