'use client';

import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';

interface Survey {
  id: number;
  survey_name: string;
  description?: string;
  code:number
}

export default function SurveyPage() {
  const router = useRouter();
  const { id } = router.query; // surveyId aus der URL
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function fetchSurvey() {
      try {
        const res = await fetch(`/api/survey/${id}`);
        console.log("Fetch survey response:", res);
        if (res.ok) {
          const data = await res.json();
          setSurvey(data);
        } else {
          setSurvey(null);
        }
      } catch (err) {
        console.error('Fehler beim Laden der Umfrage:', err);
        setSurvey(null);
      } finally {
        setLoading(false);
      }
    }

    fetchSurvey();
  }, [id]);

  if (loading) {
    return <p className="p-4">Lade Umfrage...</p>;
  }

  if (!survey) {
    return (
      <div className="p-4">
        <p>Keine Umfrage gefunden.</p>
        <Button variant="outline" onClick={() => router.push('/')}>
          Zurück zur Startseite
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full flex-col p-4">
      <Card>
        <CardHeader>
          <CardTitle>{survey.survey_name}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{survey.description ?? 'Keine Beschreibung vorhanden.'}</p>
          <div className="mt-4">
            <Button variant="outline" onClick={() => router.push('/')}>
              Zurück
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
