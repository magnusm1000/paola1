import { Study_Log } from "../types/db";
import { FullExerciseLog } from "../types/logs";
// self_assessment/mock
const jsonData = {
    "logs": [
        { "id": 14, "student_id": 3, "exercise_id": 1, "sheet_id": 3, "start": "2024-09-12T22:48:36.000Z", "end": "2024-09-12T22:48:40.000Z", "duration": 3 },
        { "id": 15, "student_id": 3, "exercise_id": 2, "sheet_id": 3, "start": "2024-09-12T22:48:47.000Z", "end": "2024-09-12T22:48:58.000Z", "duration": 11 },
        { "id": 16, "student_id": 3, "exercise_id": 1, "sheet_id": 3, "start": "2024-09-13T12:47:52.000Z", "end": "2024-09-13T12:47:59.000Z", "duration": 6 },
        { "id": 17, "student_id": 3, "exercise_id": 3, "sheet_id": 3, "start": "2024-09-13T12:48:01.000Z", "end": "2024-09-13T12:48:05.000Z", "duration": 3 },
        { "id": 18, "student_id": 3, "exercise_id": 6, "sheet_id": 3, "start": "2024-09-13T12:48:08.000Z", "end": "2024-09-13T12:48:14.000Z", "duration": 6 },
        { "id": 19, "student_id": 3, "exercise_id": 1, "sheet_id": 3, "start": "2024-09-13T15:20:59.000Z", "end": "2024-09-13T15:21:01.000Z", "duration": 2 },
        { "id": 20, "student_id": 3, "exercise_id": 2, "sheet_id": 3, "start": "2024-09-13T20:30:04.000Z", "end": "2024-09-13T20:30:09.000Z", "duration": 5 }, 
        { "id": 21, "student_id": 3, "exercise_id": 1, "sheet_id": 3, "start": "2024-09-13T20:32:04.000Z", "end": "2024-09-13T20:32:06.000Z", "duration": 1 }, 
        { "id": 22, "student_id": 3, "exercise_id": 2, "sheet_id": 3, "start": "2024-09-13T20:32:09.000Z", "end": "2024-09-13T20:32:12.000Z", "duration": 2 }, 
        { "id": 23, "student_id": 3, "exercise_id": 3, "sheet_id": 3, "start": "2024-09-13T20:32:15.000Z", "end": "2024-09-13T20:32:16.000Z", "duration": 1 }, 
        { "id": 24, "student_id": 3, "exercise_id": 4, "sheet_id": 3, "start": "2024-09-13T20:32:18.000Z", "end": "2024-09-13T20:32:20.000Z", "duration": 2 }, 
        { "id": 25, "student_id": 3, "exercise_id": 21, "sheet_id": 17, "start": "2024-09-13T20:36:12.000Z", "end": "2024-09-13T20:36:30.000Z", "duration": 18 }, 
        { "id": 26, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-14T18:14:10.000Z", "end": "2024-09-14T18:14:17.000Z", "duration": 6 }, 
        { "id": 27, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-14T18:51:14.000Z", "end": "2024-09-14T18:52:05.000Z", "duration": 51 }, 
        { "id": 28, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T19:21:29.000Z", "end": "2024-09-15T19:21:42.000Z", "duration": 13 }, 
        { "id": 29, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T19:21:48.000Z", "end": "2024-09-15T19:21:51.000Z", "duration": 3 }, 
        { "id": 30, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T19:29:28.000Z", "end": "2024-09-15T19:30:11.000Z", "duration": 43 }, 
        { "id": 31, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T19:44:02.000Z", "end": "2024-09-15T19:50:06.000Z", "duration": 363 }, 
        { "id": 32, "student_id": 3, "exercise_id": 24, "sheet_id": 41, "start": "2024-09-15T19:50:15.000Z", "end": "2024-09-15T19:54:02.000Z", "duration": 226 }, 
        { "id": 33, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T20:03:29.000Z", "end": "2024-09-15T20:06:11.000Z", "duration": 161 }, 
        { "id": 34, "student_id": 3, "exercise_id": 23, "sheet_id": 41, "start": "2024-09-15T20:07:48.000Z", "end": "2024-09-15T20:09:55.000Z", "duration": 126 }, 
        { "id": 35, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T22:14:15.000Z", "end": "2024-09-15T22:24:56.000Z", "duration": 640 }, 
        { "id": 36, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T22:25:24.000Z", "end": "2024-09-15T22:25:26.000Z", "duration": 1 }, 
        { "id": 37, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T22:45:33.000Z", "end": "2024-09-15T22:51:44.000Z", "duration": 371 }, 
        { "id": 38, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T22:56:51.000Z", "end": "2024-09-15T22:56:59.000Z", "duration": 7 }, 
        { "id": 39, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-15T23:04:43.000Z", "end": "2024-09-15T23:04:58.000Z", "duration": 15 }, 
        { "id": 40, "student_id": 3, "exercise_id": 25, "sheet_id": 41, "start": "2024-09-15T23:05:00.000Z", "end": "2024-09-15T23:05:13.000Z", "duration": 12 }, 
        { "id": 41, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-16T09:34:02.000Z", "end": "2024-09-16T09:34:09.000Z", "duration": 7 }, 
        { "id": 42, "student_id": 3, "exercise_id": 26, "sheet_id": 41, "start": "2024-09-16T09:34:14.000Z", "end": "2024-09-16T09:34:24.000Z", "duration": 10 }, 
        { "id": 43, "student_id": 3, "exercise_id": 25, "sheet_id": 41, "start": "2024-09-16T09:34:46.000Z", "end": "2024-09-16T09:35:37.000Z", "duration": 50 }, 
        { "id": 44, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-16T09:52:07.000Z", "end": "2024-09-16T09:52:21.000Z", "duration": 13 }, 
        { "id": 45, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-16T20:04:56.000Z", "end": "2024-09-16T20:04:59.000Z", "duration": 3 }, 
        { "id": 46, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-16T20:05:01.000Z", "end": "2024-09-16T20:06:37.000Z", "duration": 96 }, 
        { "id": 47, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-16T20:06:49.000Z", "end": "2024-09-16T20:07:48.000Z", "duration": 59 }, 
        { "id": 65, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-24T18:04:53.000Z", "end": "2024-09-24T18:05:09.000Z", "duration": 16 }, 
        { "id": 66, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-25T17:38:53.000Z", "end": "2024-09-25T17:38:59.000Z", "duration": 6 }, 
        { "id": 67, "student_id": 3, "exercise_id": 22, "sheet_id": 41, "start": "2024-09-25T18:22:54.000Z", "end": "2024-09-25T18:22:55.000Z", "duration": 1 }, 
        { "id": 68, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-25T21:29:46.000Z", "end": "2024-09-25T21:30:49.000Z", "duration": 63 }, 
        { "id": 69, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-25T21:31:51.000Z", "end": "2024-09-25T21:31:57.000Z", "duration": 6 }, 
        { "id": 70, "student_id": 3, "exercise_id": 28, "sheet_id": 42, "start": "2024-09-25T22:08:33.000Z", "end": "2024-09-25T22:10:19.000Z", "duration": 106 }, 
        { "id": 71, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-26T15:48:20.000Z", "end": "2024-09-26T15:48:32.000Z", "duration": 12 }, 
        { "id": 72, "student_id": 3, "exercise_id": 28, "sheet_id": 42, "start": "2024-09-26T15:48:34.000Z", "end": "2024-09-26T15:48:49.000Z", "duration": 14 }, 
        { "id": 73, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-26T16:01:25.000Z", "end": "2024-09-26T16:01:54.000Z", "duration": 29 }, 
        { "id": 74, "student_id": 3, "exercise_id": 29, "sheet_id": 42, "start": "2024-09-26T16:02:48.000Z", "end": "2024-09-26T16:02:53.000Z", "duration": 4 }, 
        { "id": 75, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-26T16:04:09.000Z", "end": "2024-09-26T16:04:11.000Z", "duration": 1 }, 
        { "id": 76, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-26T21:05:03.000Z", "end": "2024-09-26T21:05:06.000Z", "duration": 3 }, 
        { "id": 77, "student_id": 3, "exercise_id": 28, "sheet_id": 42, "start": "2024-09-26T21:23:39.000Z", "end": "2024-09-26T21:23:41.000Z", "duration": 1 }, 
        { "id": 78, "student_id": 3, "exercise_id": 29, "sheet_id": 42, "start": "2024-09-26T21:23:42.000Z", "end": "2024-09-26T21:23:45.000Z", "duration": 2 }, 
        { "id": 79, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-26T21:23:46.000Z", "end": "2024-09-26T21:23:47.000Z", "duration": 1 }, 
        { "id": 80, "student_id": 3, "exercise_id": 1, "sheet_id": 3, "start": "2024-09-26T21:46:03.000Z", "end": "2024-09-26T21:46:05.000Z", "duration": 1 }, 
        { "id": 81, "student_id": 3, "exercise_id": 1, "sheet_id": 3, "start": "2024-09-26T21:56:12.000Z", "end": "2024-09-26T21:56:15.000Z", "duration": 2 }, 
        { "id": 82, "student_id": 3, "exercise_id": 2, "sheet_id": 3, "start": "2024-09-26T21:56:16.000Z", "end": "2024-09-26T21:56:17.000Z", "duration": 1 }, 
        { "id": 83, "student_id": 3, "exercise_id": 3, "sheet_id": 3, "start": "2024-09-26T21:56:22.000Z", "end": "2024-09-26T21:56:24.000Z", "duration": 2 }, 
        { "id": 84, "student_id": 3, "exercise_id": 2, "sheet_id": 3, "start": "2024-09-26T21:56:25.000Z", "end": "2024-09-26T21:56:32.000Z", "duration": 6 }, 
        { "id": 85, "student_id": 3, "exercise_id": 2, "sheet_id": 3, "start": "2024-09-26T21:56:35.000Z", "end": "2024-09-26T21:56:36.000Z", "duration": 1 }, 
        { "id": 86, "student_id": 3, "exercise_id": 1, "sheet_id": 3, "start": "2024-09-26T22:02:14.000Z", "end": "2024-09-26T22:02:20.000Z", "duration": 6 }, 
        { "id": 87, "student_id": 3, "exercise_id": 3, "sheet_id": 3, "start": "2024-09-26T22:02:22.000Z", "end": "2024-09-26T22:02:23.000Z", "duration": 1 }, 
        { "id": 88, "student_id": 3, "exercise_id": 4, "sheet_id": 3, "start": "2024-09-26T22:04:41.000Z", "end": "2024-09-26T22:04:43.000Z", "duration": 1 }, 
        { "id": 89, "student_id": 3, "exercise_id": 6, "sheet_id": 3, "start": "2024-09-26T22:04:48.000Z", "end": "2024-09-26T22:04:50.000Z", "duration": 1 }, 
        { "id": 90, "student_id": 3, "exercise_id": 5, "sheet_id": 3, "start": "2024-09-26T22:04:51.000Z", "end": "2024-09-26T22:05:10.000Z", "duration": 19 }, 
        { "id": 91, "student_id": 3, "exercise_id": 5, "sheet_id": 3, "start": "2024-09-26T22:05:45.000Z", "end": "2024-09-26T22:05:47.000Z", "duration": 1 }, 
        { "id": 97, "student_id": 3, "exercise_id": 28, "sheet_id": 42, "start": "2024-09-27T11:04:12.000Z", "end": "2024-09-27T11:06:24.000Z", "duration": 131 }, 
        { "id": 99, "student_id": 3, "exercise_id": 29, "sheet_id": 42, "start": "2024-09-27T11:06:29.000Z", "end": "2024-09-27T11:17:54.000Z", "duration": 684 }, 
        { "id": 100, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-29T20:10:37.000Z", "end": "2024-09-29T20:12:00.000Z", "duration": 83 }, 
        { "id": 101, "student_id": 3, "exercise_id": 27, "sheet_id": 42, "start": "2024-09-30T19:47:53.000Z", "end": "2024-09-30T19:48:12.000Z", "duration": 19 }, 
        { "id": 102, "student_id": 3, "exercise_id": 28, "sheet_id": 42, "start": "2024-09-30T19:52:30.000Z", "end": "2024-09-30T19:53:38.000Z", "duration": 68 }
    ],
    "fullExerciseLogs":[{"student_id":3,"exercise_id":27,"exercise":{"id":27,"sheet_id":42,"title":"Aufgabe 1 - Tutorial","description":"- Drücke bei dieser Aufgabe auf Start/Play ( ▶️ ), um deine Lernzeit zu erfassen. \n- Lese die restlichen Aufgaben durch und drücke dann auf Pause ( ⏸ ). Deine Lernzeit wird somit gespeichert.\n- Klicke das Hilfe-Symbol (?) und schließe die Aufgabe ab.\n- Gehe zum Dashboard.\n- Lerne weiter!","solution":"Lösung: Schließe die Aufgabe ab, indem du auf den Haken drückst. Bewerte dein Erlebnis und gib ins Freitextfeld \"Hello World\" ein.\n\nTiming will be lost if you close or reload the Page When on Dashboard: press \"Learn on!\""},"log":{"student_id":3,"exercise_id":27,"correct":0,"answers":{"mood":{"name":"sufficient","color":"amber","meaning":"Ausreichend / Großteil geschafft"}},"notes":"hello World"},"logs":[{"id":68,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-25T21:29:46.000Z","end":"2024-09-25T21:30:49.000Z","duration":63},{"id":69,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-25T21:31:51.000Z","end":"2024-09-25T21:31:57.000Z","duration":6},{"id":71,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-26T15:48:20.000Z","end":"2024-09-26T15:48:32.000Z","duration":12},{"id":73,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-26T16:01:25.000Z","end":"2024-09-26T16:01:54.000Z","duration":29},{"id":75,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-26T16:04:09.000Z","end":"2024-09-26T16:04:11.000Z","duration":1},{"id":76,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-26T21:05:03.000Z","end":"2024-09-26T21:05:06.000Z","duration":3},{"id":79,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-26T21:23:46.000Z","end":"2024-09-26T21:23:47.000Z","duration":1},{"id":100,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-29T20:10:37.000Z","end":"2024-09-29T20:12:00.000Z","duration":83},{"id":101,"student_id":3,"exercise_id":27,"sheet_id":42,"start":"2024-09-30T19:47:53.000Z","end":"2024-09-30T19:48:12.000Z","duration":19}]},{"student_id":3,"exercise_id":28,"exercise":{"id":28,"sheet_id":42,"title":"Aufgabe 2 - Mathematik","description":"Löse die lineare Gleichung nach x auf: \n3x−7=2x+5","solution":"Kontrollergebnis: x = 12"},"log":{"student_id":3,"exercise_id":28,"correct":0,"answers":{"mood":{"name":"good","color":"green","meaning":"Gut"}},"notes":""},"logs":[{"id":70,"student_id":3,"exercise_id":28,"sheet_id":42,"start":"2024-09-25T22:08:33.000Z","end":"2024-09-25T22:10:19.000Z","duration":106},{"id":72,"student_id":3,"exercise_id":28,"sheet_id":42,"start":"2024-09-26T15:48:34.000Z","end":"2024-09-26T15:48:49.000Z","duration":14},{"id":77,"student_id":3,"exercise_id":28,"sheet_id":42,"start":"2024-09-26T21:23:39.000Z","end":"2024-09-26T21:23:41.000Z","duration":1},{"id":97,"student_id":3,"exercise_id":28,"sheet_id":42,"start":"2024-09-27T11:04:12.000Z","end":"2024-09-27T11:06:24.000Z","duration":131},{"id":102,"student_id":3,"exercise_id":28,"sheet_id":42,"start":"2024-09-30T19:52:30.000Z","end":"2024-09-30T19:53:38.000Z","duration":68}]},{"student_id":3,"exercise_id":29,"exercise":{"id":29,"sheet_id":42,"title":"Aufgabe 3 - Übersetzen","description":"Übersetze den folgenden kurzen, humorvollen Text ins Englische: \n„Ich habe gestern versucht, mich gesund zu ernähren. Dann fiel mir der Kuchen in den Einkaufswagen.“","solution":"Musterübersetzung: \n“I tried to eat healthy yesterday. Then the cake accidentally fell into my shopping cart.”"},"log":{"student_id":3,"exercise_id":29,"correct":0,"answers":{},"notes":"Leider kann ich kein Englisch"},"logs":[{"id":74,"student_id":3,"exercise_id":29,"sheet_id":42,"start":"2024-09-26T16:02:48.000Z","end":"2024-09-26T16:02:53.000Z","duration":4},{"id":78,"student_id":3,"exercise_id":29,"sheet_id":42,"start":"2024-09-26T21:23:42.000Z","end":"2024-09-26T21:23:45.000Z","duration":2},{"id":99,"student_id":3,"exercise_id":29,"sheet_id":42,"start":"2024-09-27T11:06:29.000Z","end":"2024-09-27T11:17:54.000Z","duration":684}]}]
}

type LogWithDateAsNumber = {
    id: number;
    student_id: number;
    exercise_id: number;
    sheet_id: number;
    start: string;
    end: string;
    duration: number;
}

const convertDate = (log: LogWithDateAsNumber) => {
    let studyLog:Study_Log = {
        ...log,
        start: new Date(log.start),
        end: new Date(log.end)
    }
    return studyLog
}

const getMockLogs = () => {
    const logs: Study_Log[] = jsonData.logs.map(log => ({
        ...log,
        start: new Date(log.start),
        end: new Date(log.end)
    }));

    return logs
}

const getFullMockLogs = () => {
    const logs: FullExerciseLog[] = jsonData.fullExerciseLogs.map(fullLog => (
        {
            ...fullLog,
            log: {
                ...fullLog.log,
                correct: false,
                answers: {
                    mood: fullLog.log.answers.mood? fullLog.log.answers.mood : {name: "neutral", color: "black", meaning:"Mood not set."}
                }
            },
            logs: fullLog.logs.map(log => convertDate(log))

        }
    ))

    return logs

}

export {getMockLogs, getFullMockLogs}