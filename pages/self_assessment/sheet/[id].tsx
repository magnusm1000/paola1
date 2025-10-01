import {Dispatch, FormEvent, SetStateAction, useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Exercise, Exercise_Sheet } from "../../../types/db";
import { ChevronDown, Watch, Play, Pause, Square, ChevronUp, CheckSquare, Clock,Check, User,ThumbsDown,ThumbsUp } from 'react-feather'
import Timer from "../../../utils/timer";
import { GetServerSideProps, NextPage } from "next";
import MoodBarometer from "../../../utils/moodBarometer";
import { FullExerciseLog } from "../../../types/logs";
import axios from 'axios';
import { X } from 'react-feather';
import SheetDropdown from '../../components/SheetDropdown';
//import { User } from '../../../types/db';
//import getUser from '../../../helpers/getUser';
import RatingBarometer from "../../../utils/ratingBarometer";
import { PersonStanding, Rat } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

interface idProps {
  id: string
}
// Testzwecke
//const mySheets = [{ id: 3, title: 'Sheet A' }, { id: 2, title: 'Aufgabenblatt B' }];
const fetchSheets = async (studentId: any) => {
  try {
    const response = await fetch(`/api/user/${studentId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch sheets');
    }
    const data = await response.json();
    return data.sheets; // Assuming the API returns a 'sheets' array
  } catch (error) {
    console.error("Error fetching sheets:", error);
    return []; // Return an empty array on error
  }
};

// const currentId = 1;
let currentId = 1; // Aktualisieren der currentId basierend auf der URL erfolgt später

export const getServerSideProps: GetServerSideProps<idProps> = async (context) => {
  const { id } = context.params as { id: string };
  return { props: { id } };
}
/** Konvertiert Sekunden in ein lesbares Format (z.B. 1h 5m) */
const formatDuration = (totalSeconds: number): string => {
    if (totalSeconds === 0) return '0m';
    
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    let parts: string[] = [];
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    // Sekunden nur anzeigen, wenn es keine Stunden oder Minuten gibt, 
    // oder wenn es die einzige Einheit ist (für kürzere Zeiten)
    if (s > 0 && h === 0 && m === 0) parts.push(`${s}s`); 

    return parts.join(' ');
};

const Sheet: NextPage<idProps> = () => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
  const router = useRouter()
  const [sheet, setSheet] = useState<Exercise_Sheet>()
  const [fullExerciseLogs, setFullExerciseLogs] = useState<FullExerciseLog[]>([])
  const [selectedExercise, setSelectedExercise] = useState<number>(0)
  const [message, setMessage] = useState<string>("404 - Sheet not found")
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
      const response = await fetch(`${rootURL}/api/exercise/withLogs/${sheetID}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if(data.fullExerciseLogs) {
          setFullExerciseLogs(data.fullExerciseLogs)
      }
    } catch (err) {
      console.error('Error loading exercises: ', err)
    }
  }

  useEffect(() => {
    const sheetID = Number(router.query.id)
    currentId = sheetID; // Aktualisieren der currentId basierend auf der URL
    const fetchSheet = async () => {
      try {
        const response = await fetch(`${rootURL}/api/sheet/${sheetID}`)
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
      if(!questioning){
        fetchSheet();
        fetchExercises();
      } else {
        setMessage('Questioning active on Exercise '+questioning)
      }
    } else {
      setMessage('Error: sheet ID ' + sheetID)
    }

  }, [router.isReady, questioning, lastUpdated])

  useEffect(() => {
    const fetchLatestLogs = async () => {
      const sheetID = Number(router.query.id);
      if (!sheetID) return;

      try {
        const response = await fetch(`${rootURL}/api/exercise/withLogs/${sheetID}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (data.fullExerciseLogs) {
          setFullExerciseLogs(data.fullExerciseLogs); // <-- Aktualisiert die Hauptdaten
        }
      } catch (err) {
        console.error("Error fetching latest logs:", err);
      }
    };

    fetchLatestLogs();
  }, [lastUpdated]); // Refetch logs whenever `lastUpdated` changes

  const handleSaveTime = async (e: FormEvent, log: FullExerciseLog) => {
    e.preventDefault();
 const durationInMinutes = parseInt(manualDuration, 10);
    
    // Hier ist nur der entscheidende try-Block:
    try {
      const endpoint = log.log ? "update" : "create";
      
      // NEU: Axios POST Call
      await axios.post(`${rootURL}/api/study_log/${endpoint}`, {
        // Stellen Sie sicher, dass Ihre API 60x Minuten erwartet,
        // oder senden Sie die Minuten und lassen die API die Umrechnung machen.
         // Hier senden wir die **Minuten** und gehen davon aus, 
         // dass die API die Speicherung der Zeit korrekt handhabt.
         // Passen Sie dies an Ihre Backend-Logik an.
        duration: durationInMinutes, 
        // ... andere Felder (exercise_id, log_id)
      });

      // 1. Schließe die Bearbeitung und setze den State zurück
      setEditingLog(undefined);
      setManualDuration('');

      // 2. Trigger den Neu-Ladevorgang des Haupt-States
      setLastUpdated(new Date()); 
      
    } catch (err) {
      // ...
    }
    const duration = parseInt(manualDuration, 10);
    if (isNaN(duration) || duration < 0) {
      alert("Please enter a valid duration.");
      return;
    }

    if (!sheet) {
      alert("Sheet information is missing.");
      return;
    }

    const start = Date.now(); // Current time as UNIX timestamp in milliseconds
    const end = start + duration * 60000; // Calculate end time as UNIX timestamp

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
      sheet_id: sheet.id, // Ensure sheet_id is always included
      duration: duration,
    };

    if (start !== end) {
      payload.start = start;
      payload.end = end;
    }

    try {
      const endpoint = log.log ? "update" : "create";
      await axios.post(`${rootURL}/api/study_log/${endpoint}`, payload);

         setEditingLog(undefined);   // Schließt das Bearbeitungsformular
      setManualDuration('');    // **WICHTIG: Setzt das manuelle Feld zurück**

      setLastUpdated(new Date()); // Trigger re-fetch
      setEditingLog(undefined); // Close editing form
     // router.reload(); // Reload the page to reflect changes
    } catch (err) {
      console.error("Failed to save time:", err);
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : "An unexpected error occurred.";
      alert(`Error: ${errorMessage}`);
    }
  };

  if (!hasMounted) {
    return <div className="container text-center">Loading...</div>; // or a loading spinner
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center text-3xl font-bold p-4">
      <Head>
        <title>{sheet ? sheet.title : message}</title>
        <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL + "/favicon.ico"} />
      </Head>
  <div className="w-full max-w-5xl mx-auto"> 
      <div className="grid gap-5 grid-cols-3 pt-20">
        <Card className="border-0">
            <CardHeader>
                <CardTitle className="w-full text-2xl text-center gap-y-4">Aktuelle Zeiterfassung für {sheet ? sheet.title : message}</CardTitle>
              <CardDescription className="text-left gap-y-4">
            {sheet && <Timer 
            takingTime={takingTime} 
            setTakingTime={setTakingTime} 
            setQuestioning={setQuestioning} 
            sheet_id={sheet.id} 
            selectedLog={selectedLog} 
            setLastUpdated={setLastUpdated}
            totalDuration={totalSheetDuration}
            /*fullExerciseLogs={fullExerciseLogs}*/
          />}
            </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              
            <div className="h-4"></div>
     

        {fullExerciseLogs.length > 0 ? <table className="w-full text-base">
          <thead>
            <tr>
              <th>Aktivität</th>
              <th>Status</th>
             
            </tr>
          </thead>
          <tbody>
          {fullExerciseLogs.map(log => {
              return (<>
                <tr className={`border-t-2 border-gray-200 ${selectedLog?.exercise.id === log.exercise.id ? 'bg-green-200' : 'hover:bg-gray-200'}`} key={log.exercise.id} onClick={() => {setSelectedLog(log);setSelectedExercise(log.exercise.id);} }>
                  <td className="p-2 text-lg">{log.exercise.title}</td>
                  <td className="p-2">
                      {log.exercise.id === selectedExercise 
                          ? <ChevronUp color="green" onClick={(e) => { e.stopPropagation(); setSelectedExercise(0) }} /> 
                          // Wenn nicht aufgeklappt, anzeigen, aber Klick soll ignoriert werden, da Klick auf TR alles öffnet.
                          : <ChevronDown color="green" />} 
                  </td><td className="p-2 flex flex-row items-center mr-4">
                 <Clock className="mr-4"/>
                    <User className="ml-4 mr-4"/>
                    <ThumbsDown className="ml-4"/>
                    <ThumbsUp/>

                    {/*
                                  const totalDurationInSeconds = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);

              // 2. Bestimme die Farbe basierend auf den Log-Einträgen und der Dauer
              let clockColor = 'gray'; // Standard: Grau (keine Zeit)
              let logStatusIcon: React.ReactNode = <></>;
              
              // Wenn Zeit erfasst wurde (über Timer ODER manuell)
              if (totalDurationInSeconds > 0) {
                  // Wir nehmen an: Jede erfasste Zeit (egal ob manuell oder Timer) macht die Clock grün
                  clockColor = 'green'; 
              } 
              // Erweiterte Logik für GELB (wenn nur ein Log-Eintrag ohne Dauer vorhanden wäre):
              // else if (log.log) { // z.B. wenn nur Selbsteinschätzung gespeichert ist, aber keine Zeit
              //     clockColor = 'amber';
              // }
              
              // Status-Icon (Haken/Quadrat) basierend auf der Selbsteinschätzung (log.log)
              if (log.log) {
                  logStatusIcon = <CheckSquare className="ml-4" color="green" />;
              } else {
                  logStatusIcon = <Check onClick={() => setQuestioning(log.exercise.id)} color="gray" className="ml-4 cursor-pointer" />;
              }
              
                    
                    takingTime?.exercise.id === log.exercise.id
                      ? <Pause color='green' fill="green" onClick={() => setTakingTime(undefined)} />
                      : takingTime
                        ? <button title="stop / pause other exercise first" disabled><Play color="gray" fill="gray" className="cursor-not-allowed" /></button>
                        : <Play color="green" fill="green" onClick={() => setTakingTime(log)} />
                    /*}
                    {/*
                      <RatingBarometer exerciseID={questioning} endAction={(newRating) => {
              setQuestioning(0);
              if (newRating) { // only refetch if rating was actually submitted
                  setLastUpdated(new Date());
              }
          }}></RatingBarometer>
                    }
                    {log.log?
                      <CheckSquare className="ml-4"></CheckSquare>:<Square onClick={() => setQuestioning(log.exercise.id)} color="green" className="ml-4"></Square>
                    */}
                  </td>
                </tr>
                {log.exercise.id === selectedExercise && (
                    <tr>
                        <td colSpan={3} className="p-4 bg-gray-50">
                            {/* Mood Line */}
                            <div className="flex justify-between items-center text-sm">
                                <span>
                                    {log.log && log.log.answers && log.log.answers.mood
                                        ? `Selbsteinschätzung: ${log.log.answers.mood.name}`
                                        : "Bisher keine Selbsteinschätzung angegeben."
                                    }
                                </span>
                                {log.log && (
                                    <button onClick={() => setQuestioning(log.exercise.id)} className="btn secondary">
                                        ändern
                                    </button>
                                )}
                            </div>

                            {/* Time Line */}
                            {editingLog?.exercise.id === log.exercise.id ? (
                                <form className="flex items-center text-sm" onSubmit={(e) => handleSaveTime(e, log)}>
                                    <input
                                        type="number"
                                        value={manualDuration}
                                        onChange={(e) => setManualDuration(e.target.value)}
                                        placeholder="Dauer in Minuten"
                                        className="p-1 border rounded"
                                        autoFocus
                                    />
                                    <button type="submit" className="btn ml-2">Speichern</button>
                                    <button type="button" className="btn secondary ml-2" onClick={() => setEditingLog(undefined)}>Abbruch</button>
                                </form>
                            ) : (
                                <div className="flex justify-between items-center text-sm">
                                    <span>
                                        {`benötigte Zeit: ${Math.round((log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0) / 60)} minutes`}
                                      {/*`benötigte Zeit: ${formatDuration(totalDurationInSeconds)}`*/} 
                                    </span>
                                    <button onClick={() => {
                                        setEditingLog(log);
                                        const totalDurationInSeconds = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);
                                        setManualDuration(Math.round(totalDurationInSeconds / 60).toString());
                                    }} className="btn">
                                        {log.logs && log.logs.length > 0 ? 'Zeit anpassen' : 'Zeit manuell eintragen'}
                                    </button>
                                </div>
                            )}
                        </td>
                    </tr>
                )}
              </>)
            })
          }
          </tbody>
        </table> : <p className="col-span-2">No exercises yet.</p>}
        {/* <a className="btn" href={rootURL + "/self_assessment"}>Dashboard</a>
       <a className="btn secondary cursor-not-allowed" href="https://moodle.lmu.de/" target="_blank">Hand in Solution</a> */}{/* ggf. Link auf GATE sezten 
        <a className="btn secondary" onClick={() => window.history.back()}>Back</a> */}
         <SheetDropdown currentSheetId={Number(router.query.id)} sheets={sheets} />
           </CardContent>
          </Card>
      </div>
      </div>
      {questioning ?
        <div className='fixed top-0 left-0 w-full h-full bg-green-700 text-white'>
          <RatingBarometer exerciseID={questioning} endAction={(newRating) => {
              setQuestioning(0);
              if (newRating) { // only refetch if rating was actually submitted
                  setLastUpdated(new Date());
              }
          }}></RatingBarometer>
          {/* MoodBarometer Übrig lassen für evtl. spätere Nutzung */}
          {/* <RatingBarometer exerciseID={questioning} endAction={(newRating) => {
          <MoodBarometer exerciseID={questioning} endAction={(newMood) => {
              setQuestioning(0);
              if (newMood) { // only refetch if mood was actually submitted
                  setLastUpdated(new Date());
              }
          }}></MoodBarometer>*/}
        </div>
        :<></>
      }
    </div>
  )
}

export default Sheet
