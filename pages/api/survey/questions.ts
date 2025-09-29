
// pages/api/survey/questions.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { title } from 'node:process';
import { getSurveys} from '../helpers/getSurvey';
// 'title' von 'process' zu importieren ist nicht notwendig und kann entfernt werden.

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();
// console.log("In Fragen-API, Verbindung hergestellt.", req);
        // Dynamischer Aufruf: Holt den Umfragenamen aus dem URL-Query-Parameter.
        // Beispiel-URL: /api/survey/questions?name=Feedback%20zur%20Anwendung
        const surveys = await getSurveys();
        //console.log("Umfragen abgerufen:", surveys);
        const surveyName = surveys.sort((a, b) => b.created_at - a.created_at)[0];

       // const surveyName = surveys[0].id; // Setzen Sie hier einen Standardnamen, falls keiner übergeben wird
        console.log("Angeforderter Umfragename:", req.query, surveys[0].id);
        // SQL-Abfrage, um alle Fragen für eine bestimmte Umfrage zu holen
        const rows = await conn.execute(
            'SELECT question_json FROM survey_questions WHERE survey_id = ?',
            [surveyName] // Hier wird der dynamische Name verwendet
        );

        // Debugging: Protokollieren Sie das Ergebnis
        // console.log('SQL Query Result (Rows):', rows);

        let questions;
        if (Array.isArray(rows)) {
            // Dies ist der Normalfall, wenn die Abfrage ein Array zurückgibt
            questions = rows.map((row: any) => row.question_json);
            console.log(`Es wurden ${questions.length} Fragen gefunden in ${surveyName}.`);
        } else {
            // Dies ist der Fall, wenn nur eine Zeile zurückgegeben wird (ein einzelnes Objekt)
            // Wir erstellen ein Array mit diesem einen Objekt, um .map() zu ermöglichen
            questions = [rows].map((row: any) => row.question_json);
            console.log(`Es wurde nur ${questions.length} Fragen gefunden.`);

        }

        const surveyPages = questions.map((question: any, index: number) => ({
            name: `page${index + 1}`,
            elements: [question]
        }));

        res.status(200).json({
            title: title ||"Feedback zur Anwendung",
            description: "Bitte beantworten Sie die folgende Frage.",
            pages: surveyPages,
            showQuestionNumbers: "off",
            pageNextText: "Weiter",
            pagePrevText: "Zurück",
            completeText: "Umfrage abschließen"
        });

    } catch (error) {
        console.error("Fehler beim Abrufen der Fragen:", error);
        const errorMessage = (error instanceof Error) ? error.message : String(error);
        res.status(500).json({ message: 'Fehler beim Abrufen der Umfragedaten.', error: errorMessage });
    } finally {
        if (conn) conn.release();
    }
}/*
// pages/api/survey/questions.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { id } = req.query;
  if (!id) {
    return res.status(400).json({ message: 'Survey ID ist erforderlich' });
  }

  let conn;
  try {
    const pool = getPool();
    conn = await pool.getConnection();

    // Hole die Fragen für die Umfrage anhand der ID
    const [rows] = await conn.query(
      'SELECT question_json FROM survey_questions WHERE survey_id = ?',
      [id]
    );

    if (!rows || (rows as any[]).length === 0) {
      return res.status(404).json({ message: 'Keine Fragen gefunden' });
    }

    const questions = (rows as any[]).map((row) => row.question_json);

    const surveyPages = questions.map((question: any, index: number) => ({
      name: `page${index + 1}`,
      elements: [question],
    }));

    res.status(200).json({
      title: "Feedback zur Anwendung",
      description: "Bitte beantworten Sie die folgende Frage.",
      pages: surveyPages,
      showQuestionNumbers: "off",
      pageNextText: "Weiter",
      pagePrevText: "Zurück",
      completeText: "Umfrage abschließen",
    });
  } catch (error) {
    console.error("Fehler beim Abrufen der Fragen:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    res.status(500).json({
      message: 'Fehler beim Abrufen der Umfragedaten.',
      error: errorMessage,
    });
  } finally {
    if (conn) conn.release();
  }
} */
