'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Button } from './ui/button';
import Link from 'next/link';
import { ChartAreaIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';

type LearningAnalysis = {
  thisWeek: number | null;
  lastWeek: number | null;
};

export default function AnalysisCard() {
  const { t } = useTranslation();

  // TEST DATEN fuer entwicklung, TODO entfernen wenn api geht
  const TEST_MODE = true;
  const TEST_DATA: LearningAnalysis = {
    thisWeek: 5,    // 5 min
    lastWeek: 3,    // 3 min
  };

  const [analysis, setAnalysis] = useState<LearningAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {

    // api skippen wenn in test mode TODO spaeter rausnehmen
    if (TEST_MODE) {
      setAnalysis(TEST_DATA);
      setIsLoading(false);
      return;
    }

    const fetchAnalysis = async () => {
      try {
        const res = await fetch('/paola/api/study_log/byOwner');
        if (!res.ok) throw new Error('Failed to fetch analysis');
        const data = await res.json();

        const logs = data.logs || [];
        console.log("Lernprotokolle:", logs);
        // Summiere alle duration-Werte
        // const total = logs.reduce((acc, obj) => acc + (Number(obj.duration) || 0), 0);

        // Start ist Montag
        // Start der aktuellen Woche
        const now = new Date();
        const dayOfWeek = now.getDay();
        const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // verschiebung damit Montag der erste Tag ist und nciht Sonntag

        const firstDayOfWeek = new Date(now);
        firstDayOfWeek.setDate(now.getDate() - diff);
        firstDayOfWeek.setHours(0, 0, 0, 0);
        // Start der letzten Woche
        const firstDayOfLastWeek = new Date(firstDayOfWeek);
        firstDayOfLastWeek.setDate(firstDayOfLastWeek.getDate() - 7);

        // logs vno dieser Woche filtern
        const thisWeekLogs = logs.filter((log) => {
            const logDate = new Date(log.created_at); // or whatever your date field is called
            return logDate >= firstDayOfWeek;
        });
        // zeit in min zaehlen
        const thisWeekTotal: number = thisWeekLogs.reduce((acc, obj) => acc + (Number(obj.duration) || 0), 0);

        // logs von letzter Woche filtern
        const lastWeekLogs = logs.filter((log) => {
            const logDate = new Date(log.created_at);
            return logDate >= firstDayOfLastWeek && logDate < firstDayOfWeek;
        });
        // zeit in min zaehlen
        const lastWeekTotal: number = lastWeekLogs.reduce((acc, obj) => acc + (Number(obj.duration) || 0), 0);

        // WICHTIG: Als Objekt setzen, weil dein Typ LearningAnalysis ein Objekt ist!
        setAnalysis({
          thisWeek: thisWeekTotal / 60,
          lastWeek: lastWeekTotal / 60,
        });

      } catch (error) {
        console.error(error);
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

  // helper um den trend fuer lernzeit zu berechnen
  const getTrend = (thisWeek: number | null, lastWeek: number | null) => {
    if (thisWeek === null || lastWeek === null || lastWeek === 0) return null;
    const percentChange = ((thisWeek - lastWeek) / lastWeek) * 100;
    return Math.round(percentChange);
  };

  if (isLoading) return null;

  return (
    <Card className="border">
      <CardHeader className="flex flex-row items-center gap-4">
        <div className="rounded-lg bg-primary/10 p-3">
          <ChartAreaIcon className="h-5 w-5 text-primary" />
        </div>
        <CardTitle>{'Lernakivitäten Überblick'}</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm text-muted-foreground">
            {analysis ? (
            <>
                <p>
                    {'Diese Woche bereits erfasst'}:{' '}
                    <span className="font-medium text-foreground">
                        {analysis.thisWeek !== null ? formatMinutes(analysis.thisWeek) : '—'}
                    </span>
                </p>
                <p>
                    {'Letzte Woche'}:{' '}
                    <span className="font-medium text-foreground">
                        {analysis.lastWeek !== null ? formatMinutes(analysis.lastWeek) : '—'}
                    </span>
                </p>
                {(() => {
                const trend = getTrend(analysis.thisWeek, analysis.lastWeek);
                if (trend === null) return null;

                const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
                const trendColor = trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-500';

                return (
                    <p className={`flex items-center gap-1 ${trendColor}`}>
                    <TrendIcon className="h-4 w-4" />
                    {trend === 0 ? (
                      '{t.trendSame}'
                    ) : (
                      <>
                        {Math.abs(trend)}% {trend > 0 ? t.trendMore : t.trendLess} {t.trendAppendage}
                        {trend > 0 ? t.trendMessageMore : t.trendMessageLess}
                      </>
                    )}
                    </p>
                );
                })()}
            </>
            ) : (
            <p>{t.noAnalysisData ?? 'Noch keine Lernzeit erfasst'}</p>
            )}
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href={analysis ? '/self_assessment' : '/self_assessment/sheet/1'}>
            {analysis
              ? (t.showDetails ?? 'Details ansehen')
              : (t.startTracking ?? 'Lernzeit erfassen')}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
