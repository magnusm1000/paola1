import { Dispatch, FormEvent, SetStateAction, useEffect, useState, Fragment } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Exercise, Exercise_Sheet } from "../../../types/db";
import { ChevronDown, Watch, Play, Pause, Square, ChevronUp, CheckSquare, Clock, Check, User, ThumbsDown, ThumbsUp } from 'react-feather'
import Timer from "../../../utils/timer";
import { GetServerSideProps, NextPage } from "next";
import MoodBarometer from "../../../utils/moodBarometer";
import { FullExerciseLog } from "../../../types/logs";
import axios from 'axios';
import { X } from 'react-feather';
import SheetDropdown from '../../../components/SheetDropdown';
import RatingBarometer from "../../../utils/ratingBarometer";
import { Aperture, PersonStanding, Rat } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';

interface idProps {
  id: string
}

const fetchSheets = async (studentId: any) => {
  try {
    const response = await fetch(`/paola/api/user/${studentId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch sheets');
    }
    const data = await response.json();
    return data.sheets;
  } catch (error) {
    console.error("Error fetching sheets:", error);
    return [];
  }
};

let currentId = 1;

export const getServerSideProps: GetServerSideProps<idProps> = async (context) => {
  const { id } = context.params as { id: string };
  return { props: { id } };
}

const formatDuration = (totalSeconds: number): string => {
  if (totalSeconds === 0) return '0m';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  let parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 && h === 0 && m === 0) parts.push(`${s}s`);
  return parts.join(' ');
};

const Sheet: NextPage<idProps> = () => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
  const router = useRouter()
  const [sheet, setSheet] = useState<Exercise_Sheet>()
  const [fullExerciseLogs, setFullExerciseLogs] = useState<FullExerciseLog[]>([])
  const [selectedExercise, setSelectedExercise] = useState<number>(0)
  const [message, setMessage] = useState<string>("Fehlende Lernaktivität")
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [sheets, setSheets] = useState<{ id: number; title: string }[]>([])
  const [takingTime, setTakingTime] = useState<FullExerciseLog>()
  const [questioning, setQuestioning] = useState<number>(0)
  const [hint, setHint] = useState<number>(0)
  const [selectedLog, setSelectedLog] = useState<FullExerciseLog | undefined>(undefined)
  const [editingLog, setEditingLog] = useState<FullExerciseLog | undefined>(undefined);
  const [manualDuration, setManualDuration] = useState<string>('');
  const [hasMounted, setHasMounted] = useState(false);
  const [totalSheetDuration, setTotalSheetDuration] = useState<number>(0);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    const totalDuration = fullExerciseLogs.reduce((total, log) => {
      const exerciseDuration = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);
      return total + exerciseDuration;
    }, 0);
    setTotalSheetDuration(totalDuration);
  }, [fullExerciseLogs]);

  const fetchExercises = async () => {
    const sheetID = Number(router.query.id)
    if (!sheetID) return;
    try {
      const response = await fetch(`/paola/api/exercise/withLogs/${sheetID}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data.fullExerciseLogs) {
        setFullExerciseLogs(data.fullExerciseLogs)
      }
    } catch (err) {
      console.error('Error loading exercises: ', err)
    }
  }

  useEffect(() => {
    const sheetID = Number(router.query.id)
    currentId = sheetID;
    const fetchSheet = async () => {
      try {
        const response = await fetch(`/paola/api/sheet/${sheetID}`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setSheet(data.sheet)
      } catch (err) {
        console.error('Error loading sheet: ', err)
      }
    }
    if (router.isReady) {
      if (!questioning) {
        fetchSheet();
        fetchExercises();
      } else {
        setMessage('Questioning active on Exercise ' + questioning)
      }
    } else {
      setMessage('Error: sheet ID ' + sheetID)
    }
  }, [router.isReady, questioning, lastUpdated])

  useEffect(() => {
    // ehemals in fetchExercises
    const fetchLatestLogs = async () => {
      const sheetID = Number(router.query.id);
      if (!sheetID) return;
      try {
        const response1 = await fetch(`/paola/api/exercise/withLogs/${sheetID}`);
        if (!response1.ok) {
          throw new Error(`HTTP error! status: ${response1.status}`);
        }
        const data = await response1.json();
        if (data.fullExerciseLogs) {
          setFullExerciseLogs(data.fullExerciseLogs);
        }
      } catch (err) {
        console.error("Error fetching latest logs:", err);
      }
    };
    fetchLatestLogs();
  }, [lastUpdated]);

  const handleSaveTime = async (e: FormEvent, log: FullExerciseLog) => {
    e.preventDefault();
    const durationInMinutesByUser = parseInt(manualDuration, 10);
    const duration = durationInMinutesByUser*60; // in Sekunden
    if (isNaN(duration) || duration <= 0) {
      alert("Bitte eine gültige Dauer in Minuten eingeben.");
      return;
    }


    if (!sheet) {
      alert("Keine Aufgabe gefunden.");
      return;
    }

    // Zeitpunkte berechnen
    const start = Date.now();
    const end = start + duration * 60 * 1000; // Minuten → Millisekunden

    // Payload für API-Aufruf
    const payload = {
      exercise_id: log.exercise.id,
      sheet_id: sheet.id,
      start,
      end,
      duration, // Minuten
    };

    try {
      //console.log("Log log:", log.log, " weiteres: ", log);
      const endpoint = log.logs ? "create" : "create"; //"update" :
      console.log("Daten senden an ", endpoint, " mit Payload:", payload);
      const response = await axios.post(`/paola/api/study_log/${endpoint}`, payload);
      console.log("✅ Zeit gespeichert:", response.data);
      alert('Die Daten wurden erfolgreich übermittelt.');
      setEditingLog(undefined);
      setManualDuration('');
      setLastUpdated(new Date());
    } catch (err) {
      console.error("❗ Fehler beim Speichern:", err);
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : "Unbekannter Fehler.";
      alert(`Fehler: ${errorMessage}`);
    }
  };
  /* const durationInMinutes = parseInt(manualDuration, 10);

   try {
     const endpoint = log.log ? "update" : "create";
     await axios.post(`/paola/api/study_log/${endpoint}`, {
       duration: durationInMinutes,
     });
     setEditingLog(undefined);
     setManualDuration('');
     setLastUpdated(new Date());
   } catch (err) {}

   const duration = parseInt(manualDuration, 10);
   if (isNaN(duration) || duration < 0) {
     alert("Please enter a valid duration.");
     return;
   }

   if (!sheet) {
     alert("Sheet information is missing.");
     return;
   }

   const start = Date.now();
   const end = start + duration * 60000;

   const payload: {
     log_id: number;
     exercise_id: number;
     sheet_id: number;
     duration: number;
     start?: number;
     end?: number;
   } = {
     log_id: log.exercise.id,
     exercise_id: log.exercise.id,
     sheet_id: sheet.id,
     duration: duration,
   };

   if (start !== end) {
     payload.start = start;
     payload.end = end;
   }

   try {
     const endpoint = log.log ? "update" : "create";
     await axios.post(`/paola/api/study_log/${endpoint}`, payload);
     setEditingLog(undefined);
     setManualDuration('');
     setLastUpdated(new Date());
     setEditingLog(undefined);
   } catch (err) {
     console.error("Failed to save time:", err);
     const errorMessage = axios.isAxiosError(err)
       ? err.response?.data?.error || err.message
       : "An unexpected error occurred.";
     alert(`Error: ${errorMessage}`);
   }
 };*/

  if (!hasMounted) {
    return <div className="container text-center">Laden...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center text-3xl font-bold p-4">
      <Head>
        <title>{sheet ? sheet.title : message}</title>
        <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL + "/paola/favicon.ico"} />
      </Head>
      <div className="w-full max-w-5xl mx-auto">
  
          <Card className="border-0">
            <CardHeader>
              <CardTitle className="w-full text-2xl text-center gap-y-4">
                Aktuelle Zeiterfassung für {sheet ? sheet.title : message}
              </CardTitle>
              <CardDescription className="text-left gap-y-4">
                {sheet && <Timer
                  takingTime={takingTime}
                  setTakingTime={setTakingTime}
                  setQuestioning={setQuestioning}
                  sheet_id={sheet.id}
                  selectedLog={selectedLog}
                  setLastUpdated={setLastUpdated}
                  totalDuration={totalSheetDuration}
                />}
              </CardDescription>
            </CardHeader>
            <CardContent className="w-full auto">
              <div className="h-4"></div>
              {fullExerciseLogs.length > 0 ? (
                <table className="w-full text-left text-base">
                  <thead>
                    <tr>
                      <th>Aktivität</th>
                       <th> </th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fullExerciseLogs.map(log => {
                      //const totalDurationInSeconds = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);
                      const totalDurationInSeconds = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);
                      const hasTime = totalDurationInSeconds > 60;
                      //  const hasUser = !!log.log?.student_id;
                      const hasAperture = !!log.log?.answers?.mood;
                      return (
                        <Fragment key={log.exercise.id}>
                          <tr
                            className={`border-t-2 border-gray-200 ${selectedLog?.exercise.id === log.exercise.id
                                ? 'bg-green-200'
                                : 'hover:bg-gray-200'
                              }`}
                            onClick={() => {
                              setSelectedLog(log);
                              setSelectedExercise(log.exercise.id);
                            }}
                          >
                            <td className="p-2 text-lg">{log.exercise.title}</td>
                            <td className="p-2">
                              {log.exercise.id === selectedExercise ? (
                                <ChevronUp
                                  color="green"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedExercise(0);
                                  }}
                                />
                              ) : (
                                <ChevronDown color="green" />
                              )}
                            </td>
                            <td className="p-2 flex flex-row items-center mr-4">
                              <Clock className="ml-4 mr-4" color={hasTime ? "green" : "gray"} />
                              {/*   <User className="ml-4 mr-4" color={hasUser ? "green" : "gray"} />*/}
                              {/*  <ThumbsUp className="ml-4 mr-4" color="green" />*/}
                              <Aperture className="ml-4 mr-4" color={hasAperture ? "green" : "gray"} />
                            </td>
                          </tr>
                          {log.exercise.id === selectedExercise && (
                            <tr>
                              <td colSpan={3} className="p-4 bg-gray-50">
                                <div className="flex justify-between items-center text-sm">
                                  <span>
                                    {log.log && log.log.answers && log.log.answers.mood
                                      ? `Selbsteinschätzung: ${log.log.answers.mood.name}`
                                      : "Bisher keine Selbsteinschätzung angegeben."
                                    }
                                  </span>
                                  {log.log && (
                                    <button
                                      onClick={() => setQuestioning(log.exercise.id)}
                                      className="btn secondary"
                                    >
                                      Einschätzung ändern
                                    </button>
                                  )} 
                                </div>
                                {editingLog?.exercise.id === log.exercise.id ? (
                                  <form
                                    className="flex items-center text-sm"
                                    onSubmit={(e) => handleSaveTime(e, log)}
                                  >
                                    <input
                                      type="number"
                                      // value={manualDuration}  // Kein Wert angeben
                                      onChange={(e) => setManualDuration(e.target.value)}
                                      placeholder="Dauer in Minuten"
                                      className="p-1 border rounded"
                                      autoFocus
                                    />
                                    <button type="submit" className="btn ml-2">Speichern</button>
                                    <button
                                      type="button"
                                      className="btn secondary ml-2"
                                      onClick={() => setEditingLog(undefined)}
                                    >
                                      Abbruch
                                    </button>
                                  </form>
                                ) : (
                                  <div className="flex justify-between items-center text-sm">
                                    <span>
                                      {`Insgesamt benötigte Zeit: ${Math.round(totalDurationInSeconds / 60)} Minuten`}
                                    </span>
                                    <button
                                      onClick={() => {
                                        setEditingLog(log);
                                        setManualDuration(log.toString());
                                      }}
                                      className="btn"
                                    >
                                      {log.logs && log.logs.length > 0 ? "Weitere Zeiten ergänzen" : "Zeit manuell eintragen"}
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <p className="col-span-2">Bisher keine Lernaktivität vorhanden.</p>
              )}
              {/*} <SheetDropdown currentSheetId={Number(router.query.id)} sheets={sheets} />*/}
            </CardContent>
          </Card>
    
      </div>
      {questioning ? (
        <div className='fixed top-0 left-0 w-full h-full bg-green-700 text-white'>
          <MoodBarometer
            exerciseID={questioning}
            endAction={setQuestioning}
          ></MoodBarometer>
        </div>
      ) : null}
    </div>
  )
}

export default Sheet
