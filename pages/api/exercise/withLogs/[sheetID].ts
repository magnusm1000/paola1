import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../../utils/db";
import { Exercise, Exercise_Log, Study_Log, User } from "../../../../types/db";
import { FullExerciseLog } from "../../../../types/logs";
import getUser from "../../helpers/getUser";
import { PoolConnection } from "mariadb";
import { getAuthenticatedUser } from "../../../../utils/auth"; // Adjust the path as necessary
import { getCurrentUserId, canAccessSheet } from "../../../../utils/courseAccess";

const exerciseToFullExerciseLog = async (exercise: Exercise, conn: PoolConnection, user: User) => {
  const sqlResponse: Exercise_Log[] = await conn.query(
    "SELECT * FROM `exercise_log` WHERE student_id = ? AND exercise_id = ?",
    [user.id, exercise.id]
  );
  const exerciseLog = sqlResponse[0] || undefined;
  // `answers` wird als JSON-String (longtext) gespeichert; MariaDB liefert es nicht automatisch
  // geparst zurück. Ohne Parsing wäre log.answers.mood immer undefined (Smiley/Selbsteinschätzung).
  if (exerciseLog && typeof (exerciseLog as any).answers === "string") {
    try {
      (exerciseLog as any).answers = JSON.parse((exerciseLog as any).answers);
    } catch {
      (exerciseLog as any).answers = undefined;
    }
  }
  const logs: Study_Log[] = await conn.query(
    "SELECT * FROM `study_log` WHERE student_id = ? AND exercise_id = ? ORDER BY start DESC",
    [user.id, exercise.id]
  );
  let fullExerciseLog: FullExerciseLog = {
    student_id: user.id,
    exercise_id: exercise.id,
    exercise: exercise,
    log: exerciseLog,
    logs: logs,
  };
  // console.log("Full Exercise Log: ", JSON.stringify(fullExerciseLog))
  return fullExerciseLog;
};

export default async function GetExercisesWithLogsBySheet(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS"); // Erlaubt GET und OPTIONS
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  const { sheetID } = req.query;

  const user = await getAuthenticatedUser(req);

  // Aufgaben eines Blattes nur für Mitglieder des zugehörigen Kurses ausliefern
  // (sonst käme man per URL an die Aufgaben fremder Kurse).
  const currentUserId = await getCurrentUserId(req);
  if (currentUserId == null) {
    return res.status(401).json({ fullExerciseLogs: false, error: "Nicht angemeldet" });
  }
  if (!(await canAccessSheet(currentUserId, Number(sheetID)))) {
    return res.status(403).json({ fullExerciseLogs: false, error: "Kein Zugriff auf dieses Blatt" });
  }

  const pool = getPool();
  let conn: PoolConnection = await pool.getConnection();

  try {
    if (user) {
      const exercises: Exercise[] = await conn.query(
        "SELECT * FROM `exercise` WHERE sheet_id = ? ORDER BY position ASC, id ASC",
        [sheetID]
      );
      const fullExerciseLogs: FullExerciseLog[] = await Promise.all(
        exercises.map((e) => exerciseToFullExerciseLog(e, conn, user))
      );
      res.status(200).json({ fullExerciseLogs: fullExerciseLogs });
      console.log(
        `Fetched ${fullExerciseLogs.length} exercises of sheet ${sheetID} with Logs for user ${user.id}: ${user.nickname}.`
      );
    } else {
      res.status(403).json({ fullExerciseLogs: false, error: "User authentication failed" });
    }
  } catch (err) {
    console.log("ERROR: " + err);
    res.status(500).json({ fullExerciseLogs: false, error: err });
  } finally {
    if (conn) conn.release();
  }
}
