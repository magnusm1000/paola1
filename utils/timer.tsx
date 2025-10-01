import axios from "axios"
import React, { Dispatch, SetStateAction, useEffect, useState } from "react"
import { Check, CheckSquare, CheckCircle, HelpCircle, Pause, Play, StopCircle, X } from "react-feather"
import { Exercise, Exercise_Log } from "../types/db"
import { FullExerciseLog } from "../types/logs"

interface TimerProps {
    takingTime: FullExerciseLog | undefined
    setTakingTime: Dispatch<SetStateAction<FullExerciseLog | undefined>>
    sheet_id: number
    setQuestioning: Dispatch<SetStateAction<number>>
    selectedLog: FullExerciseLog | undefined
    setLastUpdated: React.Dispatch<React.SetStateAction<Date>>;
    totalDuration: number;
}

const dummyLog = (studentID: number, exerciseID: number) => {
    let dummyLog: Exercise_Log = {
        student_id: studentID,
        exercise_id: exerciseID,
        correct: false,
        answers: {
            mood: { name: "sufficient", color: "amber", meaning: "Ausreichend / Großteil geschafft" }
        },
        notes: ""
    }
    return dummyLog
}

const Timer = ({ takingTime, sheet_id, setTakingTime, setQuestioning, selectedLog, setLastUpdated }: TimerProps) => {
    
    // NEU: Hält fest, ob der Timer läuft oder pausiert ist
    const [isRunning, setIsRunning] = useState<boolean>(false); 
    // NEU: Speichert den Zeitpunkt, zu dem der aktuelle Zähler gestartet wurde
    const [currentRunStart, setCurrentRunStart] = useState<number | null>(null); 
    // NEU: Speichert die Zeit, die bereits vor dem aktuellen Start oder der Pause verstrichen ist (in Millisekunden)
    const [elapsedTime, setElapsedTime] = useState<number>(0); 
    
    // Die Stunden/Minuten/Sekunden werden jetzt aus elapsedTime berechnet (siehe unten)
    const [seconds, setSeconds] = useState(0)
    const [minutes, setMinutes] = useState(0)
    const [hours, setHours] = useState(0)
    
    const [exerciseLog, setExerciseLog] = useState<FullExerciseLog | undefined>(undefined)
    const [denied, setDenied] = useState<boolean>(false)
    const [previousDuration, setPreviousDuration] = useState<number>(0)
    const [hint, setHint] = useState<boolean>(false)

    // exerciseLog immer auf selectedLog setzen, wenn selectedLog sich ändert
    useEffect(() => {
        setExerciseLog(selectedLog);
    }, [selectedLog]);

    // Funktion zur Berechnung und Aktualisierung der Anzeige
    const updateTimeDisplay = (totalTimeMs: number) => {
        const totalSeconds = Math.floor(totalTimeMs / 1000);
        setHours(Math.floor(totalSeconds / 3600));
        setMinutes(Math.floor((totalSeconds % 3600) / 60));
        setSeconds(totalSeconds % 60);
    }

    // Funktion zum Speichern der Logs
    const logTime = async (exercise_id: number, durationSeconds: number) => {
        // HIER ist die Dauer die gesamte, neu hinzugekommene Zeit (elapsedTime)
        const durationInMinutes = Math.floor(durationSeconds / 60); 

        const data = {
            exercise_id: exercise_id,
            sheet_id: sheet_id,
            // Wichtig: Start und Endzeitpunkt der aktuellen Messung
            start: currentRunStart|| Date.now(), 
            end: Date.now(),
            duration: durationInMinutes // Achtung: Hier verwenden Sie Minuten, Ihre DB erwartet Sekunden (siehe Code unten)
        }

        // BASIERT AUF IHREM VORHERIGEN CODE-AUSSCHNITT
        // Wenn Sie möchten, dass die Dauer in Sekunden an die API gesendet wird:
         const durationInSeconds = durationSeconds;
         data.duration = durationInSeconds; // Verwenden Sie seconds statt minutes

        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_ROOT_URL}/api/study_log/create`,
                data
            )
            // Nach erfolgreichem Speichern: State zurücksetzen
            setElapsedTime(0);
            setCurrentRunStart(null);
            
            // WICHTIG: Die Parent-Komponente muss nach dem Speichern aktualisiert werden!
            setLastUpdated(new Date());

        } catch (err) {
            if (err instanceof Error) {
                console.error(err.name, err.message)
            } else {
                console.error('unexpected error', err)
            }
        }
    }
    
    // ######################################################################
    // HAUPT-LOGIK FÜR START / PAUSE / STOP
    // ######################################################################
    
    useEffect(() => {
        let interval: NodeJS.Timeout | undefined;

        // 1. Wenn ein Timer aktiv ist und läuft
        if (takingTime && isRunning) {
            // Startet oder setzt das Intervall fort
            interval = setInterval(() => {
                const now = Date.now();
                
                // Aktualisiere die verstrichene Zeit: bisherige Zeit + Zeit seit dem letzten Start
                const totalTimeMs = elapsedTime + (now - (currentRunStart ?? now)); 
                updateTimeDisplay(totalTimeMs);
            }, 1000);
            
        } 
        
        // 2. Wenn kein Timer mehr aktiv ist (finales Stoppen / Abschluss)
        else if (!takingTime && exerciseLog && (elapsedTime > 0 || (currentRunStart !== null))) {
            // Dies wird nur einmal ausgelöst, wenn takingTime auf undefined gesetzt wird.
            
            // Berechne die gesamte verstrichene Zeit der letzten Messung
            let finalTimeMs = elapsedTime;
            if (currentRunStart !== null) {
                finalTimeMs += (Date.now() - currentRunStart);
            }
            
            // Speichere die Zeit (in Sekunden)
            const finalDurationSeconds = Math.floor(finalTimeMs / 1000);
            if (finalDurationSeconds > 0) {
                 logTime(exerciseLog.exercise.id, finalDurationSeconds);
            } else {
                // Wenn die Dauer 0 war, setzen wir nur die States zurück
                setElapsedTime(0);
                setCurrentRunStart(null);
                setLastUpdated(new Date());
            }

            // Setze alle Timer-relevanten States zurück
            setIsRunning(false);
            setExerciseLog(undefined);
            setHours(0);
            setMinutes(0);
            setSeconds(0);
        }

        // Cleanup: Intervall immer beenden
        return () => interval && clearInterval(interval);

    }, [takingTime, isRunning, currentRunStart, elapsedTime]); // Dependencies angepasst!


    // Hilfsfunktion zum Starten oder Wiederaufnehmen
    const handleStartClick = (log: FullExerciseLog) => {
        setTakingTime(log);
        setIsRunning(true);
        setCurrentRunStart(Date.now()); // Der Zähler startet ab jetzt
        
        // Wenn Sie die Gesamt-Gespeicherte Zeit von der DB beim Start anzeigen wollen:
        if (log.logs.length > 0) {
            const allDurations = log.logs.map((log) => log.duration);
            let allSeconds = allDurations.reduce((allSeconds, moreSeconds) => allSeconds + moreSeconds);
            setPreviousDuration(allSeconds);
        }
    };
    
    // Funktion zum Pausieren
    const handlePauseClick = () => {
        if (!takingTime || !isRunning) return; // Nur pausieren, wenn er läuft

        // 1. Berechne die Zeit, die seit dem letzten Start vergangen ist
        const timeSinceStart = Date.now() - (currentRunStart ?? Date.now());
        
        // 2. Addiere diese Zeit zur bisherigen Gesamtzeit
        const newElapsedTime = elapsedTime + timeSinceStart;
        setElapsedTime(newElapsedTime);
        
        // 3. Setze den Startpunkt zurück und stoppe das Laufen
        setCurrentRunStart(null);
        setIsRunning(false);

        updateTimeDisplay(newElapsedTime); // Aktualisiere die Anzeige ein letztes Mal
    }
    
    // Funktion zum finalen Abschluss (Stoppen und Speichern)
    const handleStopAndSave = () => {
        // WICHTIG: takingTime auf undefined setzen triggert den useEffect, 
        // der die finale Zeit berechnet und logTime aufruft.
        setTakingTime(undefined);
    }
    
    // ######################################################################
    // RENDER-LOGIK
    // ######################################################################
    
    // Die aktuell angezeigte Zeit ist die Summe aus elapsed und currentRun
    const currentTotalTimeMs = isRunning && currentRunStart !== null 
        ? elapsedTime + (Date.now() - currentRunStart) 
        : elapsedTime;
    
    // Formatierte Zeit für die Anzeige
    const displayHours = Math.floor(currentTotalTimeMs / (1000 * 60 * 60));
    const displayMinutes = Math.floor((currentTotalTimeMs / (1000 * 60)) % 60);
    const displaySeconds = Math.floor((currentTotalTimeMs / 1000) % 60);


    return (
        <div className="col-span-2 text-center border-stone-600 border-2 rounded-full p-3 gap-3">
            <div className="font-mono text-xl">
                {displayHours > 0 && displayHours + ":"}
                {displayMinutes >= 10 ? displayMinutes : "0" + displayMinutes}:
                {displaySeconds >= 10 ? displaySeconds : "0" + displaySeconds}
            </div>
            <div className="text-lg">{(selectedLog ? selectedLog.exercise.title : 
            "Starte eine Aufgabe!")}</div>
            
            <div className="col-span-2 flex max-w-36 m-auto justify-evenly text-sm space-x-8">
                {/* Start/Pause/Weiter Button */}
                {!takingTime ? (
                    // Timer ist inaktiv und muss neu gestartet werden
                    selectedLog ?
                        <Play 
                            color="green" 
                            size={48} 
                            onClick={() => handleStartClick(selectedLog)} 
                            className="cursor-pointer" 
                        />
                        : <Play className="cursor-not-allowed" color="gray" size={48} />
                ) : (
                    // Timer läuft ODER ist pausiert
                    isRunning ? (
                        // Läuft -> Zeige Pause-Button
                        <Pause 
                            color="orange" 
                            size={48} 
                            onClick={handlePauseClick} 
                            className="cursor-pointer" 
                        />
                    ) : (
                        // Pausiert -> Zeige Weiter-Button
                        <Play 
                            color="green" 
                            size={48} 
                            onClick={() => {
                                // Weiter-Klick: setzt das Laufen fort
                                setIsRunning(true);
                                setCurrentRunStart(Date.now());
                            }} 
                            className="cursor-pointer" 
                        />
                    )
                )}

                {/* Finaler Abschluss-Button (Speichern und Stoppen) */}
                {takingTime && (
                    <CheckCircle 
                        color="green" 
                        size={48} 
                        className="ml-4 cursor-pointer" 
                        onClick={handleStopAndSave}
                    />
                )}
                
                {/* ... Rest des Codes (Check, HelpCircle, Hints, Denied) ... */}
                
                            {/* Aufgabe speichern */}
                {exerciseLog ?
                    exerciseLog.log ?
                        <CheckSquare size={48} />
                        :
                        <Check
                            className="cursor-pointer ml-4"
                            color="green"
                            onClick={() => {
                                setQuestioning(exerciseLog.exercise.id)
                                let changedLog = exerciseLog
                                changedLog.log = dummyLog(exerciseLog.student_id,// exerciseLog.exercise_id)
                                             exerciseLog.exercise.id)
                                setExerciseLog(changedLog)
                                takingTime && setTakingTime(undefined)
                            }}
                        />
                    :
                    <Check color="grey" size={48} className="mcursor-not-allowed ml-4" />} 
                {exerciseLog && (minutes > 0 || previousDuration+seconds > 0 || hours > 0) ?
                    <HelpCircle onClick={() => setHint(true)} color={exerciseLog ? 'green' : 'gray'} size={48} className="cursor-pointer ml-2" /> :
                    <HelpCircle color='gray' onClick={() => setDenied(true)} size={48} className="cursor-pointer ml-2" />
                }
            </div>
                {/* Hinweise anzeigen */}
            {hint &&
                <div className='fixed top-1/3 left-0 w-full h-3/5 bg-green-700 text-white'>
                    <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
                        <X color="white" size={48} className="absolute top-3 right-3" onClick={() => setHint(false)} />
                        <div className="text-white text-lg whitespace-pre-wrap text-left">{exerciseLog?.exercise.solution}</div>
                    </div>
                </div>}
            {denied &&
                <div className='fixed top-1/3 left-0 w-full h-3/5 bg-stone-500 text-white'>
                    <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
                        <X color="white" size={48} className="absolute top-3 right-3" onClick={() => setDenied(false)} />
                        <div className="text-white text-lg whitespace-pre-wrap text-left">Hier werden die Hinweise angegeben nach einer Minuter Lernzeit.</div>
                    </div>
                </div>}
        </div>
    )
}

export default Timer
