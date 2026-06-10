import axios from "axios"
import { useRouter } from "next/router"
import React, { Dispatch, SetStateAction, useEffect, useState } from "react"
import { Check, CheckSquare, CheckCircle, HelpCircle, Pause, Play, StopCircle, X } from "react-feather"
import { Minus, Plus, Timer as TimerIcon } from "lucide-react"
import { Exercise_Log } from "../types/db"
import { FullExerciseLog } from "../types/logs"
import { useTranslation } from '../hooks/useTranslation';

interface TimerProps {
    takingTime: FullExerciseLog | undefined
    setTakingTime: Dispatch<SetStateAction<FullExerciseLog | undefined>>
    sheet_id: number
    setQuestioning: Dispatch<SetStateAction<number>>
    selectedLog: FullExerciseLog | undefined
    setLastUpdated: React.Dispatch<React.SetStateAction<Date>>;
    totalDuration: number; // Nicht direkt im Timer verwendet, aber beibehalten
    fullExerciseLogs?: FullExerciseLog[]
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

const Timer = ({ takingTime, sheet_id, setTakingTime, setQuestioning, selectedLog, setLastUpdated, fullExerciseLogs }: TimerProps) => {

    const router = useRouter();
    const { t } = useTranslation();

    // ob der Timer läuft oder pausiert ist
    const [isRunning, setIsRunning] = useState<boolean>(false);
    // zeitpunkt, zu dem der aktuelle timer gestartet wurde
    const [currentRunStart, setCurrentRunStart] = useState<number | null>(null);
    // zeit, die bereits vor dem aktuellen Start oder der Pause verstrichen ist (in Millisekunden)
    const [elapsedTime, setElapsedTime] = useState<number>(0);

    // Die Stunden/Minuten/Sekunden werden jetzt aus elapsedTime berechnet (Beibehalten für Konsistenz, aber nicht mehr Haupt-State)
    const [seconds, setSeconds] = useState(0)
    const [minutes, setMinutes] = useState(0)
    const [hours, setHours] = useState(0)

    const [exerciseLog, setExerciseLog] = useState<FullExerciseLog | undefined>(undefined)
    const [denied, setDenied] = useState<boolean>(false)
    const [previousDuration, setPreviousDuration] = useState<number>(0)
    const [hint, setHint] = useState<boolean>(false)

    // Pomodoro state
    const [pomodoroEnabled, setPomodoroEnabled] = useState<boolean>(false)
    const [pomodoroMinutes, setPomodoroMinutes] = useState<number>(25)
    const [pomodoroRemainingMs, setPomodoroRemainingMs] = useState<number>(25 * 60 * 1000)
    const [pomodoroFinished, setPomodoroFinished] = useState<boolean>(false)

    // exerciseLog immer auf selectedLog setzen, wenn selectedLog sich ändert
    useEffect(() => {
        setExerciseLog(selectedLog);
    }, [selectedLog]);

    // Alert anzeigen wenn Pomodoro fertig wird
    useEffect(() => {
        if (pomodoroFinished) {
            // timout damit alert nicht den State-Update blockiert
            setTimeout(() => {
                window.alert(t.pomodoroFinishedMessage);
            }, 0);
        }
    }, [pomodoroFinished]);

    // Funktion zur Berechnung und Aktualisierung der Anzeige
    const updateTimeDisplay = (totalTimeMs: number) => {
        const totalSeconds = Math.floor(totalTimeMs / 1000);
        setHours(Math.floor(totalSeconds / 3600));
        setMinutes(Math.floor((totalSeconds % 3600) / 60));
        setSeconds(totalSeconds % 60);
    }

    // Funktion zum Speichern der Logs
    const logTime = async (exercise_id: number, durationSeconds: number, isPomodoro: boolean = false) => {

        const data = {
            exercise_id: exercise_id,
            sheet_id: sheet_id,
            // Wichtig: Start und Endzeitpunkt der aktuellen Messung
            start: currentRunStart || Date.now(),
            end: Date.now(),
            duration: durationSeconds, // Dauer in Sekunden
            is_pomodoro: isPomodoro
        }
//console.log("Logging PlACE: ", process.env.NEXT_PUBLIC_ROOT_URL);
        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_ROOT_URL}/paola/api/study_log/create`,
                data, { withCredentials: true } 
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

// Funktion zum Speichern des Hinweis-Klicks
const logHintClick = async (exercise_id: number, sheet_id: number) => {


    const data = {
        exercise_id: exercise_id,
        sheet_id: sheet_id,
        timestamp: Date.now(), // Zeitpunkt des Klicks
        // Hier können Sie optional weitere Daten senden, z.B. ob ein Hinweis vorhanden war
    }

    try {
        await axios.post(
            `${process.env.NEXT_PUBLIC_ROOT_URL}/paola/api/study_log/log_hint_click`, // **Neuer oder existierender Endpunkt**
            data, { withCredentials: true } 
        )
        // console.log("Hint Click logged successfully for exercise:", exercise_id);
    } catch (err) {
        if (err instanceof Error) {
            console.error('Error logging hint click:', err.name, err.message)
        } else {
            console.error('Unexpected error logging hint click', err)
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

            interval = setInterval(() => {
                const now = Date.now();

                // Aktualisiere die verstrichene Zeit: bisherige Zeit + Zeit seit dem letzten Start
                const totalTimeMs = elapsedTime + (now - (currentRunStart ?? now));
                updateTimeDisplay(totalTimeMs);

                // Pomodoro: Countdown aktualisieren und prüfen ob abgelaufen
                if (pomodoroEnabled) {
                    const totalPomodoroMs = pomodoroMinutes * 60 * 1000;
                    const remaining = totalPomodoroMs - totalTimeMs;
                    setPomodoroRemainingMs(Math.max(0, remaining));

                    if (remaining <= 0 && !pomodoroFinished) {
                        setPomodoroFinished(true);
                        setIsRunning(false);
                        // Automatisch speichern
                        const finalDurationSeconds = Math.floor(totalTimeMs / 1000);
                        if (exerciseLog && finalDurationSeconds > 0) {
                            logTime(exerciseLog.exercise.id, finalDurationSeconds, true);
                        }
                        setTakingTime(undefined);
                        setElapsedTime(0);
                        setCurrentRunStart(null);
                    }
                }
            }, 1000);

        }

        // 2. Wenn kein Timer mehr aktiv ist (finales Stoppen / Abschluss)
        else if (!takingTime && exerciseLog && (elapsedTime > 0 || (currentRunStart !== null))) {
            clearInterval(interval); // Sicherstellen, dass das Intervall gestoppt wird

            // Berechne die gesamte verstrichene Zeit der letzten Messung
            let finalTimeMs = elapsedTime;
            if (currentRunStart !== null) {
                finalTimeMs += (Date.now() - currentRunStart);
            }

            // Speichere die Zeit (in Sekunden)
            const finalDurationSeconds = Math.floor(finalTimeMs / 1000);

            if (finalDurationSeconds > 0 && !pomodoroFinished) {
                logTime(exerciseLog.exercise.id, finalDurationSeconds, pomodoroEnabled);
            }

            // Setze alle Timer-relevanten States zurück
            setIsRunning(false);
            setExerciseLog(undefined);
            setElapsedTime(0);
            setCurrentRunStart(null);
            setHours(0);
            setMinutes(0);
            setSeconds(0);
            setPomodoroFinished(false);
            setPomodoroRemainingMs(pomodoroMinutes * 60 * 1000);
        }

        // Cleanup: Intervall immer beenden
        return () => interval && clearInterval(interval);

    }, [takingTime, isRunning, currentRunStart, elapsedTime, exerciseLog, logTime]); // logTime als dependency hinzugefügt


    // ######################################################################
    // NEUE LOGIK: SEITE SCHLIESSEN/VERLASSEN ALERT
    // ######################################################################

// ######################################################################
// SEITE VERLASSEN / TIMER ALERT + LOCALSTORAGE
// ######################################################################
useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
        if (isRunning) {
            // Warnung im Browser
            event.preventDefault();
            event.returnValue = t.leavingPageAlertMessage;

            // Verstrichene Zeit im LocalStorage speichern
            const totalTimeMs = elapsedTime + (currentRunStart ? Date.now() - currentRunStart : 0);
            localStorage.setItem('timerElapsedTime', totalTimeMs.toString());

            // Optional: auch die exerciseId speichern
            if (exerciseLog) {
                localStorage.setItem('timerExerciseId', exerciseLog.exercise.id.toString());
            }
        }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup
    return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
    };
}, [isRunning, elapsedTime, currentRunStart, exerciseLog]);

// Interne Navigation (next router) abfangen, solange Timer läuft
useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
        if (!isRunning) return;
        const confirmed = window.confirm(
            t.leavingPageAlertMessage
        );
        if (!confirmed) {
            router.events.emit('routeChangeError');
            // eslint-disable-next-line no-throw-literal
            throw 'routeChange aborted by timer guard.';
        }
    };

    router.events.on('routeChangeStart', handleRouteChangeStart);
    return () => {
        router.events.off('routeChangeStart', handleRouteChangeStart);
    };
}, [isRunning, router]);


    // Hilfsfunktion zum Starten oder Wiederaufnehmen
    const handleStartClick = (log: FullExerciseLog) => {
        setTakingTime(log);
        setIsRunning(true);
        setCurrentRunStart(Date.now()); // Der Zähler startet ab jetzt
        setPomodoroFinished(false);
        if (pomodoroEnabled) setPomodoroRemainingMs(pomodoroMinutes * 60 * 1000);

        // Hole die Gesamt-Gespeicherte Zeit von der DB beim Start (falls Logs existieren)
        if (log.logs.length > 0) {
            const allDurations = log.logs.map((log) => log.duration);
            let allSeconds = allDurations.reduce((allSeconds, moreSeconds) => allSeconds + moreSeconds);
            setPreviousDuration(allSeconds);
        } else {
            setPreviousDuration(0);
        }
    };

    // Funktion zum Pausieren
    const handlePauseClick = () => {
        if (!takingTime || !isRunning) return;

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
        // takingTime auf undefined setzen triggert den useEffect zum Speichern.
        setTakingTime(undefined);
    }

    // ######################################################################
    // RENDER-LOGIK
    // ######################################################################

    // Die aktuell angezeigte Zeit (laufend oder pausiert)
    const currentTotalTimeMs = isRunning && currentRunStart !== null
        ? elapsedTime + (Date.now() - currentRunStart)
        : elapsedTime;

    // Gesamt gelernte Zeit (in Sekunden) für die Hinweis-Logik
    const totalDurationSeconds = Math.floor(currentTotalTimeMs / 1000) + previousDuration;
    const minTimeForHintSeconds = 0; // 1 Minute

    // Formatierte Zeit für die Anzeige
    const displayTimeMs = pomodoroEnabled ? pomodoroRemainingMs : currentTotalTimeMs;
    const displayHours = Math.floor(displayTimeMs / (1000 * 60 * 60));
    const displayMinutes = Math.floor((displayTimeMs / (1000 * 60)) % 60);
    const displaySeconds = Math.floor((displayTimeMs / 1000) % 60);

    const canAdjustPomodoro = !takingTime; // Nur anpassen wenn Timer nicht läuft

    return (
        <div className="col-span-2 text-center border-stone-600 border-2 rounded-full p-3 gap-3">
            <div className={`font-mono text-xl ${pomodoroEnabled ? 'text-red-600' : ''}`}>
                {displayHours > 0 && displayHours + ":"}
                {displayMinutes >= 10 ? displayMinutes : "0" + displayMinutes}:
                {displaySeconds >= 10 ? displaySeconds : "0" + displaySeconds}
            </div>
            <div className="text-lg flex items-center justify-center">
                <span className="flex-1 text-center">
                    {takingTime
                        ? `${t.timerRunningFor} ${takingTime.exercise.title}`
                        : (selectedLog ? selectedLog.exercise.title : t.timerStartTask)}
                </span>
                {/* Pomodoro Toggle — far right */}
                <button
                    onClick={() => {
                        if (!takingTime) {
                            const next = !pomodoroEnabled;
                            setPomodoroEnabled(next);
                            if (next) setPomodoroRemainingMs(pomodoroMinutes * 60 * 1000);
                        }
                    }}
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-full border-2 transition-colors text-sm ${
                        pomodoroEnabled
                            ? 'bg-red-100 border-red-500 text-red-600'
                            : 'border-gray-300 text-gray-400 hover:border-gray-500'
                    } ${takingTime ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    title={pomodoroEnabled ? t.timerPomodoroDisable : t.timerPomodoroEnable}
                >
                    <TimerIcon size={22} />
                    <span>{t.timerPomodoroLabel} {pomodoroEnabled ? t.timerPomodoroOn : t.timerPomodoroOff}</span>
                </button>
            </div>

            {/* max-w-sm anstelle von max-w-36 für mehr Platz */}
            <div className="col-span-2 flex max-w-sm m-auto justify-evenly text-sm space-x-8">

                {/* 1. Start/Pause/Weiter Button */}
                {!takingTime ? (
                    // Timer ist inaktiv
                    selectedLog ?
                        <span className="inline-flex" title={t.timerTooltipStart} aria-label={t.timerTooltipStart}>
                            <Play
                                color="green"
                                size={48}
                                onClick={() => handleStartClick(selectedLog)}
                                className="cursor-pointer"
                            />
                        </span>
                        : <span className="inline-flex" title={t.timerTooltipStart} aria-label={t.timerTooltipStart}><Play className="cursor-not-allowed" color="gray" size={48} /></span>
                ) : (
                    // Timer läuft ODER ist pausiert
                    isRunning ? (
                        // Läuft -> Zeige Pause-Button
                        <span className="inline-flex" title={t.timerTooltipPause} aria-label={t.timerTooltipPause}>
                            <Pause
                                color="orange"
                                size={48}
                                onClick={handlePauseClick}
                                className="cursor-pointer"
                            />
                        </span>
                    ) : (
                        // Pausiert -> Zeige Weiter-Button
                        <span className="inline-flex" title={t.timerTooltipResume} aria-label={t.timerTooltipResume}>
                            <Play
                                color="green"
                                size={48}
                                onClick={() => {
                                    setIsRunning(true);
                                    setCurrentRunStart(Date.now());
                                }}
                                className="cursor-pointer"
                            />
                        </span>
                    )
                )}

                {/* 2. Finaler Abschluss-Button (Speichern und Stoppen) */}
                {takingTime && (
                    <span className="inline-flex" title={t.timerTooltipStop} aria-label={t.timerTooltipStop}>
                        <CheckCircle
                            color="green"
                            size={48}
                            className="cursor-pointer"
                            onClick={handleStopAndSave}
                        />
                    </span>
                )}

                {/* 3. Aufgabe als erledigt markieren (Check / CheckSquare) ToDo- Überarbeiten*/}
                {exerciseLog ? (
                    exerciseLog.log ? (
                        // Bereits erledigt
                        <CheckSquare size={48} color="green" className="ml-4" />
                    ) : (
                        // Erledigen Button (aktiv)
                        <Check
                            className="cursor-pointer ml-4"
                            color="green"
                            size={48}
                            onClick={() => {
                                setQuestioning(exerciseLog.exercise.id);
                                let changedLog = exerciseLog;
                                changedLog.log = dummyLog(exerciseLog.student_id, exerciseLog.exercise.id);
                                setExerciseLog(changedLog);
                                takingTime && setTakingTime(undefined);
                            }}
                        />
                    )
                ) : (
                    // Deaktiviert, da keine Aufgabe ausgewählt ist
                    <Check color="gray" size={48} className="cursor-not-allowed ml-4" />
                )}

                {/* 4. HelpCircle (Hinweis) */}
                {exerciseLog && totalDurationSeconds >= minTimeForHintSeconds ? (
                    // Aktiv: Zeit erreicht
                    <span className="inline-flex ml-2" title={t.timerTooltipHints} aria-label={t.timerTooltipHints}>
                        <HelpCircle
                            onClick={() =>{

                        logHintClick(exerciseLog.exercise.id, sheet_id);

                                // Prüfen, ob ein Hinweis hinterlegt ist
                                if (exerciseLog.exercise.solution) {
                                    setHint(true);
                                } else {
                                    setDenied(true);
                                }
                            }      }
                            color={'green'}
                            size={48}
                            className="cursor-pointer"
                        />
                    </span>
                ) : (
                    // Deaktiviert: Zeit nicht erreicht oder keine Aufgabe ausgewählt
                    <span className="inline-flex ml-2" title={t.timerTooltipHints} aria-label={t.timerTooltipHints}>
                        <HelpCircle
                            color='gray'
                            onClick={() => setDenied(true)}
                            size={48}
                            className="cursor-not-allowed"
                        />
                    </span>
                )}

                {/* Pomodoro +/- Kontrollen (nur sichtbar wenn Pomodoro aktiv) */}
                {pomodoroEnabled && (
                    <div className="flex items-center gap-1 ml-4">
                        <button
                            onClick={() => {
                                if (canAdjustPomodoro && pomodoroMinutes > 2) {
                                    const newMin = pomodoroMinutes > 5 ? pomodoroMinutes - 5 : 2;
                                    setPomodoroMinutes(newMin);
                                    setPomodoroRemainingMs(newMin * 60 * 1000);
                                }
                            }}
                            className={`${canAdjustPomodoro && pomodoroMinutes > 2 ? 'text-red-500 cursor-pointer hover:font-semibold' : 'text-gray-300 cursor-not-allowed'}`}
                            title={t.timerDecreaseTime}
                        >
                            <Minus size={24} />
                        </button>
                        <span className="text-base text-red-600 font-mono">{pomodoroMinutes}m</span>
                        <button
                            onClick={() => {
                                if (canAdjustPomodoro) {
                                    const newMin = pomodoroMinutes === 2 ? 5 : pomodoroMinutes + 5;
                                    setPomodoroMinutes(newMin);
                                    setPomodoroRemainingMs(newMin * 60 * 1000);
                                }
                            }}
                            className={`${canAdjustPomodoro ? 'text-red-500 cursor-pointer hover:font-semibold' : 'text-gray-300 cursor-not-allowed'}`}
                            title={t.timerIncreaseTime}
                        >
                            <Plus size={24} />
                        </button>
                    </div>
                )}
            </div>

            {/* Hinweise anzeigen */}
            {hint &&
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setHint(false)}
                >
                    <div
                        className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between bg-green-700 px-5 py-4 text-white">
                            <div className="flex items-center gap-2">
                                <HelpCircle size={24} />
                                <span className="text-lg font-semibold">
                                    {exerciseLog?.exercise.title ?? t.timerHintTitle}
                                </span>
                            </div>
                            <X
                                size={24}
                                className="cursor-pointer transition-opacity hover:opacity-70"
                                onClick={() => setHint(false)}
                            />
                        </div>
                        {/* Inhalt */}
                        <div className="overflow-y-auto px-6 py-5">
                            <p className="whitespace-pre-wrap text-left text-base font-normal leading-relaxed text-gray-800">
                                {exerciseLog?.exercise.solution}
                            </p>
                        </div>
                    </div>
                </div>}
          
        </div>
    )
}

export default Timer
