
'use client';

import { SurveyProgressList } from '../../components/app/survey-progress-list';
import { TotalSurveyProgress } from '../../components/app/total-survey-progress';
import { WeeklyProgressChart } from '../../components/app/weekly-progress-chart';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Button } from '../../components/ui/button';
import { Check, X, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';
import Link from 'next/link';

// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getWeeklyProgressData } from '@/services/surveyService';
const weeklyData = [
    { date: 'Letzte Woche', 'Mitarbeiterzufriedenheit 2024': 75, 'Feedback zur Arbeitsumgebung': 40, 'IT-Service-Bewertung': 90, 'Schulungs- und Entwicklungsbedarf': 25 },
    { date: 'Diese Woche', 'Mitarbeiterzufriedenheit 2024': 60, 'Feedback zur Arbeitsumgebung': 30, 'IT-Service-Bewertung': 80, 'Schulungs- und Entwicklungsbedarf': 15 },
];

type Rating = 'thumbs-up-2' | 'thumbs-up-1' | 'neutral' | 'thumbs-down-1' | 'thumbs-down-2' | null;

// TODO: Ersetzen Sie diese Beispieldaten durch einen Datenbankaufruf.
// Beispiel: import { getSheetData, updateSheetRating } from '@/services/sheetService';
const initialSheetData = [
  { id: 1, name: 'Download', logs: 2, minutes: 5, erledigt: true, rating: 'thumbs-up-1' as Rating },
  { id: 2, name: 'Download', logs: 0, minutes: 2, erledigt: false, rating: null as Rating },
  { id: 3, name: 'Download', logs: 0, minutes: 3, erledigt: false, rating: null as Rating },
  { id: 4, name: 'Generate QR Code', logs: 0, minutes: 1, erledigt: false, rating: null as Rating },
  { id: 5, name: 'Haltbarkeitstests', logs: 1002, minutes: 60, erledigt: true, rating: 'thumbs-down-1' as Rating },
  { id: 6, name: 'Test', logs: 0, minutes: 10, erledigt: false, rating: null as Rating },
  { id: 7, name: 'Test', logs: 0, minutes: 15, erledigt: false, rating: null as Rating },
  { id: 8, name: 'Test', logs: 0, minutes: 5, erledigt: false, rating: null as Rating },
];

const RatingControl = ({ rating, onRate }: { rating: Rating, onRate: (newRating: Rating) => void }) => {
  const ratingOptions: { value: Rating; icon: React.ReactNode }[] = [
    { value: 'thumbs-up-2', icon: <div className="flex"><ThumbsUp className="h-5 w-5 text-green-600" /><ThumbsUp className="h-5 w-5 text-green-600" /></div> },
    { value: 'thumbs-up-1', icon: <ThumbsUp className="h-5 w-5 text-green-500" /> },
    { value: 'neutral', icon: <Minus className="h-5 w-5 text-gray-500" /> },
    { value: 'thumbs-down-1', icon: <ThumbsDown className="h-5 w-5 text-orange-500" /> },
    { value: 'thumbs-down-2', icon: <div className="flex"><ThumbsDown className="h-5 w-5 text-red-600" /><ThumbsDown className="h-5 w-5 text-red-600" /></div> },
  ];

  return (
    <div className="flex items-center gap-2">
      {ratingOptions.map(opt => (
        <Button
          key={opt.value}
          variant={rating === opt.value ? 'secondary' : 'ghost'}
          size="icon"
          onClick={() => onRate(opt.value)}
          className={`rounded-full transition-transform transform hover:scale-110 ${rating === opt.value ? 'border-2 border-primary' : ''}`}
        >
          {opt.icon}
        </Button>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [sheetData, setSheetData] = useState(initialSheetData);
  // const [weeklyProgress, setWeeklyProgress] = useState([]);

  // useEffect(() => {
  //   // TODO: Daten aus der Datenbank laden
  //   // const fetchData = async () => {
  //   //   const sheets = await getSheetData();
  //   //   setSheetData(sheets);
  //   //   const progress = await getWeeklyProgressData();
  //   //   setWeeklyProgress(progress);
  //   // };
  //   // fetchData();
  // }, []);


  const handleRatingChange = async (id: number, newRating: Rating) => {
    // Optimistisches UI-Update
    setSheetData(prevData =>
      prevData.map(item => (item.id === id ? { ...item, rating: newRating } : item))
    );
    // TODO: Änderung in der Datenbank speichern
    // try {
    //   await updateSheetRating(id, newRating);
    // } catch (error) {
    //   console.error("Fehler beim Speichern der Bewertung:", error);
    //   // Rollback bei Fehler
    //   setSheetData(initialSheetData); 
    // }
  };

  return (
    <div className="flex w-full flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Analytics</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-4xl gap-6">
          <Tabs defaultValue="week">
            <div className='flex items-center gap-2'>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="week">Aktuelle Woche</TabsTrigger>
                <TabsTrigger value="total">Gesamtübersicht</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="week">
              <Card>
                <CardHeader>
                  <CardTitle>Wöchentlicher Fortschritt</CardTitle>
                  <CardDescription>
                    Hier sehen Sie den Fortschritt Ihrer Umfragen in dieser Woche im Vergleich zur letzten Woche.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <WeeklyProgressChart data={weeklyData} />
                  <div className="mt-6">
                     <SurveyProgressList />
                  </div>
                </CardContent>
              </Card>
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Sheet Übersicht</CardTitle>
                  <CardDescription>Übersicht über alle Sheets</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40%]">Name</TableHead>
                        <TableHead className="text-center">Erledigt</TableHead>
                        <TableHead className="text-center w-[40%]">Einschätzung</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sheetData.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                              <div className="font-medium">{item.name}</div>
                              <div className="text-sm text-muted-foreground">{item.logs} logs / {item.minutes} min</div>
                          </TableCell>
                          <TableCell className="text-center">
                            {item.erledigt ? <Check className="mx-auto h-5 w-5 text-green-500" /> : <X className="mx-auto h-5 w-5 text-red-500" />}
                          </TableCell>
                          <TableCell>
                            <RatingControl rating={item.rating} onRate={(newRating) => handleRatingChange(item.id, newRating)} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="total">
              <Card>
                <CardHeader>
                  <CardTitle>Gesamtübersicht</CardTitle>
                  <CardDescription>
                    Ihr gesamter Fortschritt für alle Umfragen bis heute.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                    <TotalSurveyProgress />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
