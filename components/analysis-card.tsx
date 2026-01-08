'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Button } from './ui/button';
import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';

type LearningAnalysis = {
  thisWeek: number | null;
  lastWeek: number | null;
};

export default function AnalysisCard() {
  const { t } = useTranslation();

  const [analysis, setAnalysis] = useState<LearningAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const res = await fetch('/paola/pages/api/study_log/byOwner');
        if (!res.ok) throw new Error('Failed to fetch analysis');
        const data = await res.json();
        setAnalysis(data);
      } catch (error) {
        setAnalysis(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalysis();
  }, []);

  const formatMinutes = (min: number) => {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${h}h ${m}min`;
  };

  if (isLoading) return null;

  return (
    <Card className="border">
      <CardHeader className="flex flex-row items-center gap-4">
        <div className="rounded-lg bg-primary/10 p-3">
          <ClipboardList className="h-5 w-5 text-primary" />
        </div>
        <CardTitle>{t.learningAnalysisTitle ?? 'Lernanalyse'}</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm text-muted-foreground">
          {analysis ? (
            <>
              <p>
                {t.thisWeek ?? 'Diese Woche'}:{' '}
                <span className="font-medium text-foreground">
                  {analysis.thisWeek !== null
                    ? formatMinutes(analysis.thisWeek)
                    : '—'}
                </span>
              </p>
              <p>
                {t.lastWeek ?? 'Letzte Woche'}:{' '}
                <span className="font-medium text-foreground">
                  {analysis.lastWeek !== null
                    ? formatMinutes(analysis.lastWeek)
                    : t.noData ?? 'keine Daten'}
                </span>
              </p>
            </>
          ) : (
            <p>{t.noAnalysisData ?? 'Noch keine Lernzeit erfasst'}</p>
          )}
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href={analysis ? '/analysis' : '/tasks'}>
            {analysis
              ? (t.showDetails ?? 'Details ansehen')
              : (t.startTracking ?? 'Lernzeit erfassen')}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
