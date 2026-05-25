'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Button } from './ui/button';
import Link from 'next/link';
import { ChartAreaIcon, TrendingUp, TrendingDown, Minus, ClipboardList } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';

type LearningAnalysis = {
  thisWeek: number | null;
  lastWeek: number | null;
  twoWeeksAgo: number | null;
  threeWeeksAgo: number | null;
};

// return montag fuer eine beliebige woche (vor weeksAgo wochen)
const getWeekStart = (weeksAgo: number): Date => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const monday = new Date(now);
  monday.setDate(now.getDate() - diff - (weeksAgo * 7));
  monday.setHours(0, 0, 0, 0);
  return monday;
};

// return sonntag fuer eine beliebige woche (gegeben montag der woche)
const getWeekEnd = (monday: Date): Date => {
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
};

export default function AnalysisCard() {
  const { t } = useTranslation();

  // TEST DATEN fuer entwicklung, TODO entfernen wenn api geht
  const TEST_MODE = true;
  const TEST_DATA: LearningAnalysis = {
    thisWeek: 5,
    lastWeek: 4,
    twoWeeksAgo: 3,
    threeWeeksAgo: 3,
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

        const firstDayOfWeek = getWeekStart(0);
        const firstDayOfLastWeek = getWeekStart(1);
        const firstDayOfTwoWeeksAgo = getWeekStart(2);
        const firstDayOfThreeWeeksAgo = getWeekStart(3);

        // summiert die duration aller logs in einem zeitfenster [from, to)
        const sumDurationBetween = (from: Date, to: Date | null): number =>
          logs
            .filter((log: { created_at: string; start: string }) => {
              const logDate = new Date(log.created_at || log.start);
              return logDate >= from && (to === null || logDate < to);
            })
            .reduce(
              (acc: number, obj: { duration: number }) => acc + (Number(obj.duration) || 0),
              0
            );

        setAnalysis({
          thisWeek: sumDurationBetween(firstDayOfWeek, null) / 60,
          lastWeek: sumDurationBetween(firstDayOfLastWeek, firstDayOfWeek) / 60,
          twoWeeksAgo: sumDurationBetween(firstDayOfTwoWeeksAgo, firstDayOfLastWeek) / 60,
          threeWeeksAgo: sumDurationBetween(firstDayOfThreeWeeksAgo, firstDayOfTwoWeeksAgo) / 60,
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
    const m = Math.round(min % 60);
    return `${h}h ${m}min`;
  };

  const getTrend = (current: number | null, previous: number | null) => {
    if (current === null || previous === null || previous === 0) return null;
    const percentChange = ((current - previous) / previous) * 100;
    return Math.round(percentChange);
  };

  // summiert zwei wochen-werte, null wenn einer fehlt
  const sumWeeks = (a: number | null, b: number | null) =>
    a === null || b === null ? null : a + b;

  // rendert eine progress-pill fuer einen trend-wert (% veraenderung) mit label
  const renderTrendPill = (trend: number | null, label: string) => {
    if (trend === null) return null;

    let backgroundColor = '#f3f4f6';
    let color = '#6b7280';
    let Icon = Minus;
    let sign = '';
    if (trend > 0) {
      backgroundColor = '#dcfce7';
      color = '#16a34a';
      Icon = TrendingUp;
      sign = '+';
    } else if (trend < 0) {
      backgroundColor = '#fee2e2';
      color = '#dc2626';
      Icon = TrendingDown;
      sign = '-';
    }

    return (
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center self-center rounded-full px-3 py-1.5" style={{ backgroundColor }}>
          <Icon className="h-4 w-4 mr-2" style={{ color }} />
          <span className="text-sm font-semibold" style={{ color }}>{sign}{Math.abs(trend)}%</span>
        </div>
        <span className="text-[10px] text-muted-foreground">{label}</span>
      </div>
    );
  };

  if (isLoading) return null;

  return (
    <Card className="border">
      <CardHeader className="flex flex-row items-center gap-4 pb-2">
        <div className="rounded-lg bg-primary/10 p-3">
          <ChartAreaIcon className="h-5 w-5 text-primary" />
        </div>
        <CardTitle>{t.activityTitle}</CardTitle>
      </CardHeader>

      <CardContent className="pt-4 border-t">
        {analysis ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">{t.thisWeek}</p>
                <p className="text-lg font-semibold text-foreground">
                  {analysis.thisWeek !== null ? formatMinutes(analysis.thisWeek) : '—'}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">{t.lastWeek}</p>
                <p className="text-lg font-semibold text-foreground">
                  {analysis.lastWeek !== null ? formatMinutes(analysis.lastWeek) : '—'}
                </p>
              </div>
              {renderTrendPill(getTrend(analysis.thisWeek, analysis.lastWeek), t.trendWeek)}
              {renderTrendPill(
                getTrend(
                  sumWeeks(analysis.thisWeek, analysis.lastWeek),
                  sumWeeks(analysis.twoWeeksAgo, analysis.threeWeeksAgo)
                ),
                t.trend2Weeks
              )}
            </div>

            <Button asChild variant="outline" size="sm">
              <Link href="/self_assessment">
                {t.showDetails ?? 'Details ansehen'}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{t.noAnalysisData ?? 'Noch keine Lernzeit erfasst'}</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/self_assessment/sheet/1">
                {t.startTracking ?? 'Lernzeit erfassen'}
              </Link>
            </Button>
          </div>
        )}
      </CardContent>

      <CardHeader className="border-t">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-3">
            <ClipboardList className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-lg">{t.labelquestions}</CardTitle>
        </div>
        <CardDescription>{t.labelquestionsDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={'/tasks'}>{t.tasksInput}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
