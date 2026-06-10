import { Dispatch, FormEvent, SetStateAction, useEffect, useState, Fragment } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Exercise, Exercise_Sheet, Mood } from "../../../types/db";
import {
    ChevronDown,
    Watch,
    Play,
    Pause,
    Square,
    ChevronUp,
    CheckSquare,
    Clock,
    Check,
    User,
    ThumbsDown,
    ThumbsUp,
} from "react-feather";
import Timer from "../../../utils/timer";
import { GetServerSideProps, NextPage } from "next";
import MoodBarometer from "../../../utils/moodBarometer";
import { FullExerciseLog } from "../../../types/logs";
import axios from "axios";
import { X } from "react-feather";
import SheetDropdown from "../../../components/SheetDropdown";
import RatingBarometer from "../../../utils/ratingBarometer";
import { Bookmark, PersonStanding, Rat } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../components/ui/card";
import { useTranslation } from "../../../hooks/useTranslation";
import { MilestonesCard } from "../../../components/milestones-card";
import { InlineMoodControl } from "../../../components/inline-mood-control";

interface idProps {
    id: string;
}

const fetchSheets = async (studentId: any) => {
    try {
        const response = await fetch(`/paola/api/user/${studentId}`);
        if (!response.ok) {
            throw new Error("Failed to fetch sheets");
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
};

const formatDuration = (totalSeconds: number): string => {
    if (totalSeconds === 0) return "0m";
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    let parts: string[] = [];
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    if (s > 0 && h === 0 && m === 0) parts.push(`${s}s`);
    return parts.join(" ");
};

const Sheet: NextPage<idProps> = () => {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
    const router = useRouter();
    const { t } = useTranslation();
    const [sheet, setSheet] = useState<Exercise_Sheet>();
    const [fullExerciseLogs, setFullExerciseLogs] = useState<FullExerciseLog[]>([]);
    const [selectedExercise, setSelectedExercise] = useState<number>(0);
    const [message, setMessage] = useState<string>(t.sheetMissingActivity);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [sheets, setSheets] = useState<{ id: number; title: string }[]>([]);
    const [takingTime, setTakingTime] = useState<FullExerciseLog>();
    const [questioning, setQuestioning] = useState<number>(0);
    const [hint, setHint] = useState<number>(0);
    const [selectedLog, setSelectedLog] = useState<FullExerciseLog | undefined>(undefined);
    const [editingLog, setEditingLog] = useState<FullExerciseLog | undefined>(undefined);
    const [manualDuration, setManualDuration] = useState<string>("");
    const [hasMounted, setHasMounted] = useState(false);
    const [totalSheetDuration, setTotalSheetDuration] = useState<number>(0);
    const [prevSheet, setPrevSheet] = useState<Exercise_Sheet>();
    const [prevFullExerciseLogs, setPrevFullExerciseLogs] = useState<FullExerciseLog[]>([]);
    const [prevSelectedExercise, setPrevSelectedExercise] = useState<number>(0);
    const [prevEditingLog, setPrevEditingLog] = useState<FullExerciseLog | undefined>(undefined);
    const [prevManualDuration, setPrevManualDuration] = useState<string>("");
    const [prevTotalSheetDuration, setPrevTotalSheetDuration] = useState<number>(0);
    const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        setHasMounted(true);
    }, []);

    useEffect(() => {
        const fetchBookmarks = async () => {
            try {
                const response = await fetch(`/paola/api/bookmark/byUser`);
                if (!response.ok) return;
                const data = await response.json();
                setBookmarkedIds(new Set(data.bookmarks.map((b: any) => b.exercise_id)));
            } catch (err) {
                console.error("Error loading bookmarks:", err);
            }
        };
        fetchBookmarks();
    }, []);

    const toggleBookmark = async (exerciseId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const response = await fetch(`/paola/api/bookmark/toggle`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ exercise_id: exerciseId }),
            });
            if (!response.ok) return;
            const data = await response.json();
            setBookmarkedIds((prev) => {
                const next = new Set(prev);
                if (data.bookmarked) next.add(exerciseId);
                else next.delete(exerciseId);
                return next;
            });
        } catch (err) {
            console.error("Error toggling bookmark:", err);
        }
    };

    // Inline-Mood speichern (Check-Icon in der Aufgaben-Zeile). Vorhandene Notizen
    // werden mitgeschickt, damit das Upsert sie nicht überschreibt.
    const saveMood = async (exerciseId: number, mood: Mood, existingNotes: string): Promise<boolean> => {
        try {
            const response = await fetch(`/paola/api/exercise_log/create`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    exercise_id: exerciseId,
                    answers: JSON.stringify({ mood }),
                    notes: existingNotes ?? "",
                }),
            });
            if (!response.ok) return false;
            // Liste neu laden, damit der gespeicherte Mood angezeigt wird
            setLastUpdated(new Date());
            return true;
        } catch (err) {
            console.error("Error saving mood:", err);
            return false;
        }
    };

    useEffect(() => {
        const totalDuration = fullExerciseLogs.reduce((total, log) => {
            const exerciseDuration = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);
            return total + exerciseDuration;
        }, 0);
        setTotalSheetDuration(totalDuration);
    }, [fullExerciseLogs]);

    useEffect(() => {
        const totalDuration = prevFullExerciseLogs.reduce((total, log) => {
            const exerciseDuration = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);
            return total + exerciseDuration;
        }, 0);
        setPrevTotalSheetDuration(totalDuration);
    }, [prevFullExerciseLogs]);

    const fetchExercises = async () => {
        const sheetID = Number(router.query.id);
        if (!sheetID) return;
        try {
            const response = await fetch(`/paola/api/exercise/withLogs/${sheetID}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (data.fullExerciseLogs) {
                setFullExerciseLogs(data.fullExerciseLogs);
            }
        } catch (err) {
            console.error("Error loading exercises: ", err);
        }
    };

    useEffect(() => {
        const sheetID = Number(router.query.id);
        currentId = sheetID;
        const fetchSheet = async () => {
            try {
                const response = await fetch(`/paola/api/sheet/${sheetID}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setSheet(data.sheet);
            } catch (err) {
                console.error("Error loading sheet: ", err);
            }
        };
        if (router.isReady) {
            if (!questioning) {
                fetchSheet();
                fetchExercises();
            } else {
                setMessage("Questioning active on Exercise " + questioning);
            }
        } else {
            setMessage(`${t.alertErrorPrefix}: sheet ID ` + sheetID);
        }
    }, [router.isReady, questioning, lastUpdated]);

    // vorheriges Sheet vom gleichen Kurs holen
    useEffect(() => {
        if (!sheet) return;
        const fetchPrevSheet = async () => {
            try {
                const response = await fetch(`/paola/api/sheet/byCourse?course_id=${sheet.course_id}`);
                if (!response.ok) return;
                const data = await response.json();
                const courseSheets: Exercise_Sheet[] = data.sheets;
                // Sort by id to find the sheet before the current one
                const sorted = courseSheets.sort((a, b) => a.id - b.id);
                const currentIndex = sorted.findIndex((s) => s.id === sheet.id);
                if (currentIndex > 0) {
                    const prev = sorted[currentIndex - 1];
                    setPrevSheet(prev);
                    // Fetch exercises with logs for previous sheet
                    const exResponse = await fetch(`/paola/api/exercise/withLogs/${prev.id}`);
                    if (exResponse.ok) {
                        const exData = await exResponse.json();
                        if (exData.fullExerciseLogs) {
                            setPrevFullExerciseLogs(exData.fullExerciseLogs);
                        }
                    }
                }
            } catch (err) {
                console.error("Error fetching previous sheet:", err);
            }
        };
        fetchPrevSheet();
    }, [sheet, lastUpdated]);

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
        const duration = durationInMinutesByUser * 60; // in Sekunden
        if (isNaN(duration) || duration <= 0) {
            alert(t.alertInvalidDuration);
            return;
        }

        if (!sheet) {
            alert(t.alertNoSheet);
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
            alert(t.alertDataSaved);
            setEditingLog(undefined);
            setManualDuration("");
            setLastUpdated(new Date());
        } catch (err) {
            console.error("❗ Fehler beim Speichern:", err);
            const errorMessage = axios.isAxiosError(err) ? err.response?.data?.error || err.message : t.errorUnknown;
            alert(`${t.alertErrorPrefix}: ${errorMessage}`);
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

    const handleSaveTimePrev = async (e: FormEvent, log: FullExerciseLog) => {
        e.preventDefault();
        const durationInMinutesByUser = parseInt(prevManualDuration, 10);
        const duration = durationInMinutesByUser * 60;
        if (isNaN(duration) || duration <= 0) {
            alert(t.alertInvalidDuration);
            return;
        }
        if (!prevSheet) {
            alert(t.alertNoSheet);
            return;
        }
        const start = Date.now();
        const end = start + duration * 60 * 1000;
        const payload = {
            exercise_id: log.exercise.id,
            sheet_id: prevSheet.id,
            start,
            end,
            duration,
        };
        try {
            const response = await axios.post(`/paola/api/study_log/create`, payload);
            alert(t.alertDataSaved);
            setPrevEditingLog(undefined);
            setPrevManualDuration("");
            setLastUpdated(new Date());
        } catch (err) {
            console.error("Fehler beim Speichern:", err);
            const errorMessage = axios.isAxiosError(err) ? err.response?.data?.error || err.message : t.errorUnknown;
            alert(`${t.alertErrorPrefix}: ${errorMessage}`);
        }
    };

    if (!hasMounted) {
        return <div className="container text-center">{t.loading}</div>;
    }

    return (
        <div className="flex flex-col items-center text-3xl font-bold p-4">
            <Head>
                <title>{sheet ? sheet.title : message}</title>
                <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL + "/paola/favicon.ico"} />
            </Head>
            <div className="w-full max-w-5xl min-w-0 mx-auto">
                {/* aktuelle woche */}
                <Card className="border-0 p-10 flex flex-col justify-top" style={{ minHeight: "55vh" }}>
                    <CardHeader>
                        <CardTitle className="w-full text-2xl text-center gap-y-4">
                            {t.sheetCurrentTimeTracking} {sheet ? sheet.title : message}
                        </CardTitle>
                        <CardDescription className="text-left gap-y-4">
                            {sheet && (
                                <Timer
                                    takingTime={takingTime}
                                    setTakingTime={setTakingTime}
                                    setQuestioning={setQuestioning}
                                    sheet_id={sheet.id}
                                    selectedLog={selectedLog}
                                    setLastUpdated={setLastUpdated}
                                    totalDuration={totalSheetDuration}
                                />
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="w-full auto">
                        <div className="h-4"></div>
                        {fullExerciseLogs.length > 0 ? (
                            <table className="w-full text-left text-base">
                                <thead>
                                    <tr>
                                        <th>{t.sheetColActivity}</th>
                                        <th> </th>
                                        <th>{t.sheetColStatus}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {fullExerciseLogs.map((log) => {
                                        //const totalDurationInSeconds = (log.logs || []).reduce((acc, currentLog) => acc + currentLog.duration, 0);
                                        const totalDurationInSeconds = (log.logs || []).reduce(
                                            (acc, currentLog) => acc + currentLog.duration,
                                            0
                                        );
                                        const hasTime = totalDurationInSeconds > 60;
                                        //  const hasUser = !!log.log?.student_id;
                                        return (
                                            <Fragment key={log.exercise.id}>
                                                <tr
                                                    className={`border-t-2 border-gray-200 ${
                                                        selectedLog?.exercise.id === log.exercise.id
                                                            ? "bg-green-200"
                                                            : "hover:bg-gray-200"
                                                    }`}
                                                    onClick={() => {
                                                        if (takingTime && takingTime.exercise.id !== log.exercise.id) {
                                                            const proceed = window.confirm(
                                                                t.confirmTimerRunning
                                                                    .replace(/\{current\}/g, takingTime.exercise.title)
                                                                    .replace(/\{new\}/g, log.exercise.title)
                                                            );
                                                            if (!proceed) return;
                                                        }
                                                        setSelectedLog(log);
                                                        setSelectedExercise(log.exercise.id);
                                                    }}
                                                >
                                                    <td className="p-2 text-lg">
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className="inline-flex flex-shrink-0"
                                                                title={bookmarkedIds.has(log.exercise.id) ? t.tooltipBookmarkRemove : t.tooltipBookmarkAdd}
                                                                aria-label={bookmarkedIds.has(log.exercise.id) ? t.tooltipBookmarkRemove : t.tooltipBookmarkAdd}
                                                            >
                                                                <Bookmark
                                                                    size={18}
                                                                    className="cursor-pointer text-green-700"
                                                                    fill={
                                                                        bookmarkedIds.has(log.exercise.id)
                                                                            ? "currentColor"
                                                                            : "none"
                                                                    }
                                                                    onClick={(e) => toggleBookmark(log.exercise.id, e)}
                                                                />
                                                            </span>
                                                            {log.exercise.title}
                                                        </div>
                                                    </td>
                                                    <td className="p-2">
                                                        {log.exercise.id === selectedExercise ? (
                                                            <span className="inline-flex" title={t.tooltipCollapseDetails} aria-label={t.tooltipCollapseDetails}>
                                                                <ChevronUp
                                                                    color="green"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setSelectedExercise(0);
                                                                    }}
                                                                />
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex" title={t.tooltipExpandDetails} aria-label={t.tooltipExpandDetails}>
                                                                <ChevronDown color="green" />
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="p-2 flex flex-row items-center mr-4">
                                                        <span className="inline-flex" title={t.tooltipTrackedTime} aria-label={t.tooltipTrackedTime}>
                                                            <Clock
                                                                className="ml-4 mr-4"
                                                                color={hasTime ? "green" : "gray"}
                                                            />
                                                        </span>
                                                        {/*   <User className="ml-4 mr-4" color={hasUser ? "green" : "gray"} />*/}
                                                        {/*  <ThumbsUp className="ml-4 mr-4" color="green" />*/}
                                                        {/* Inline-Mood (Smiley + +/-) ganz rechts in der Zeile */}
                                                        <InlineMoodControl
                                                            currentMood={log.log?.answers?.mood}
                                                            onSave={(mood) =>
                                                                saveMood(log.exercise.id, mood, log.log?.notes ?? "")
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                                {log.exercise.id === selectedExercise && (
                                                    <tr>
                                                        <td colSpan={3} className="p-4 bg-gray-50">
                                                            <div className="flex justify-between items-center text-sm">
                                                                <span>
                                                                    {log.log && log.log.answers && log.log.answers.mood
                                                                        ? `${t.sheetSelfAssessmentLabel} ${log.log.answers.mood.name}`
                                                                        : t.sheetNoSelfAssessment}
                                                                </span>
                                                                {log.log && (
                                                                    <button
                                                                        onClick={() => setQuestioning(log.exercise.id)}
                                                                        className="btn secondary"
                                                                    >
                                                                        {t.sheetChangeAssessment}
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
                                                                        onChange={(e) =>
                                                                            setManualDuration(e.target.value)
                                                                        }
                                                                        placeholder={t.sheetDurationPlaceholder}
                                                                        className="p-1 border rounded"
                                                                        autoFocus
                                                                    />
                                                                    <button type="submit" className="btn ml-2">
                                                                        {t.save}
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        className="btn secondary ml-2"
                                                                        onClick={() => setEditingLog(undefined)}
                                                                    >
                                                                        {t.abbruch}
                                                                    </button>
                                                                </form>
                                                            ) : (
                                                                <div className="flex justify-between items-center text-sm">
                                                                    <span>
                                                                        {`${t.sheetTotalTimeNeeded} ${Math.round(totalDurationInSeconds / 60)} ${t.sheetMinutes}`}
                                                                    </span>
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingLog(log);
                                                                            setManualDuration(log.toString());
                                                                        }}
                                                                        className="btn"
                                                                    >
                                                                        {log.logs && log.logs.length > 0
                                                                            ? t.sheetAddMoreTime
                                                                            : t.sheetEnterTimeManually}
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
                            <p className="col-span-2">{t.sheetNoActivityYet}</p>
                        )}
                        {/*} <SheetDropdown currentSheetId={Number(router.query.id)} sheets={sheets} />*/}
                    </CardContent>
                </Card>

                {/* Vorherige Woche */}
                {prevSheet ? (
                    <Card className="border-0 p-10 mt-8 opacity-70 grayscale">
                        <CardHeader>
                            <CardTitle className="w-full text-2xl text-center gap-y-4">
                                {t.sheetPrevWeekTimeTracking} {prevSheet.title}
                            </CardTitle>
                            <CardDescription className="text-center text-sm text-gray-500">
                                {t.sheetPrevWeekDesc}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="w-full auto">
                            <div className="h-4"></div>
                            {prevFullExerciseLogs.length > 0 ? (
                                <table className="w-full text-left text-base">
                                    <thead>
                                        <tr>
                                            <th>Aktivität</th>
                                            <th> </th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {prevFullExerciseLogs.map((log) => {
                                            const totalDurationInSeconds = (log.logs || []).reduce(
                                                (acc, currentLog) => acc + currentLog.duration,
                                                0
                                            );
                                            const hasTime = totalDurationInSeconds > 60;
                                            return (
                                                <Fragment key={log.exercise.id}>
                                                    <tr
                                                        className={`border-t-2 border-gray-200 hover:bg-gray-200`}
                                                        onClick={() => {
                                                            setPrevSelectedExercise(
                                                                prevSelectedExercise === log.exercise.id
                                                                    ? 0
                                                                    : log.exercise.id
                                                            );
                                                        }}
                                                    >
                                                        <td className="p-2 text-lg">
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className="inline-flex flex-shrink-0"
                                                                    title={bookmarkedIds.has(log.exercise.id) ? t.tooltipBookmarkRemove : t.tooltipBookmarkAdd}
                                                                    aria-label={bookmarkedIds.has(log.exercise.id) ? t.tooltipBookmarkRemove : t.tooltipBookmarkAdd}
                                                                >
                                                                    <Bookmark
                                                                        size={18}
                                                                        className="cursor-pointer text-green-700"
                                                                        fill={
                                                                            bookmarkedIds.has(log.exercise.id)
                                                                                ? "currentColor"
                                                                                : "none"
                                                                        }
                                                                        onClick={(e) => toggleBookmark(log.exercise.id, e)}
                                                                    />
                                                                </span>
                                                                {log.exercise.title}
                                                            </div>
                                                        </td>
                                                        <td className="p-2">
                                                            {log.exercise.id === prevSelectedExercise ? (
                                                                <span className="inline-flex" title={t.tooltipCollapseDetails} aria-label={t.tooltipCollapseDetails}>
                                                                    <ChevronUp
                                                                        color="green"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            setPrevSelectedExercise(0);
                                                                        }}
                                                                    />
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex" title={t.tooltipExpandDetails} aria-label={t.tooltipExpandDetails}>
                                                                    <ChevronDown color="green" />
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="p-2 flex flex-row items-center mr-4">
                                                            <span className="inline-flex" title={t.tooltipTrackedTime} aria-label={t.tooltipTrackedTime}>
                                                                <Clock
                                                                    className="ml-4 mr-4"
                                                                    color={hasTime ? "green" : "gray"}
                                                                />
                                                            </span>
                                                            {/* Inline-Mood (Smiley + +/-) auch in der Vorwochen-Übersicht */}
                                                            <InlineMoodControl
                                                                currentMood={log.log?.answers?.mood}
                                                                onSave={(mood) =>
                                                                    saveMood(log.exercise.id, mood, log.log?.notes ?? "")
                                                                }
                                                            />
                                                        </td>
                                                    </tr>
                                                    {log.exercise.id === prevSelectedExercise && (
                                                        <tr>
                                                            <td colSpan={3} className="p-4 bg-gray-50">
                                                                <div className="flex justify-between items-center text-sm">
                                                                    <span>
                                                                        {log.log &&
                                                                        log.log.answers &&
                                                                        log.log.answers.mood
                                                                            ? `Selbsteinschätzung: ${log.log.answers.mood.name}`
                                                                            : "Bisher keine Selbsteinschätzung angegeben."}
                                                                    </span>
                                                                </div>
                                                                {prevEditingLog?.exercise.id === log.exercise.id ? (
                                                                    <form
                                                                        className="flex items-center text-sm"
                                                                        onSubmit={(e) => handleSaveTimePrev(e, log)}
                                                                    >
                                                                        <input
                                                                            type="number"
                                                                            onChange={(e) =>
                                                                                setPrevManualDuration(e.target.value)
                                                                            }
                                                                            placeholder={t.sheetDurationPlaceholder}
                                                                            className="p-1 border rounded"
                                                                            autoFocus
                                                                        />
                                                                        <button type="submit" className="btn ml-2">
                                                                            {t.save}
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            className="btn secondary ml-2"
                                                                            onClick={() => setPrevEditingLog(undefined)}
                                                                        >
                                                                            {t.abbruch}
                                                                        </button>
                                                                    </form>
                                                                ) : (
                                                                    <div className="flex justify-between items-center text-sm">
                                                                        <span>
                                                                            {`${t.sheetTotalTimeNeeded} ${Math.round(totalDurationInSeconds / 60)} ${t.sheetMinutes}`}
                                                                        </span>
                                                                        <button
                                                                            onClick={() => {
                                                                                setPrevEditingLog(log);
                                                                                setPrevManualDuration("");
                                                                            }}
                                                                            className="btn"
                                                                        >
                                                                            {log.logs && log.logs.length > 0
                                                                                ? t.sheetAddMoreTime
                                                                                : t.sheetEnterTimeManually}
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
                                <p className="col-span-2">{t.sheetNoActivityYet}</p>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-0 mt-8 opacity-60">
                        <CardHeader>
                            <CardTitle className="w-full text-xl text-center text-gray-400">
                                {t.sheetNoPrevSheet}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                )}
            </div>
            {questioning ? (
                <div className="fixed top-0 left-0 w-full h-full bg-green-700 text-white">
                    <MoodBarometer
                        exerciseID={questioning}
                        endAction={setQuestioning}
                        initialMood={
                            fullExerciseLogs.find((l) => l.exercise.id === questioning)?.log?.answers?.mood
                        }
                        initialNotes={
                            fullExerciseLogs.find((l) => l.exercise.id === questioning)?.log?.notes ?? ""
                        }
                    ></MoodBarometer>
                </div>
            ) : null}
        <MilestonesCard />
        </div>
    );
};

export default Sheet;
