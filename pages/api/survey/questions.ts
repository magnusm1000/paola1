// pages/api/survey/questions.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
// 'title' von 'node:process' wird nicht benötigt und wurde entfernt.
// 'getSurveys' wird nicht benötigt, da wir die ID direkt über req.query erwarten.

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    // Erwartet die Umfrage-ID als Query-Parameter (z.B. /api/survey/questions?id=123)
    const { id } = req.query;
    const surveyId = Array.isArray(id) ? id[0] : id; // Stellt sicher, dass es ein String ist

    if (!surveyId) {
        return res.status(400).json({ message: 'Umfrage ID (id) im Query-Parameter ist erforderlich.' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();

        // 1. Hole alle Fragen-JSONs für die gegebene Survey ID
        // Hinweis: Abhängig von Ihrer Datenbank-Library kann die Rückgabe [rows, fields] sein
        const [questionRows] = await conn.execute(
            'SELECT question_json FROM survey_questions WHERE survey_id = ?',
            [surveyId]
        );

        const questionArray = Array.isArray(questionRows) ? questionRows : [questionRows];

        if (questionArray.length === 0 || !questionArray[0]) {
            return res.status(404).json({ message: 'Keine Fragen für diese Umfrage gefunden.' });
        }

        // 2. Parsen und Validieren jedes JSON-Strings im Array
        const parsedQuestions = questionArray
            .map((row: any) => {
                try {
                    // WICHTIG: Den JSON-String in ein Objekt umwandeln
                    return JSON.parse(row.question_json);
                } catch (e) {
                    console.error('Fehler beim Parsen einer Frage-JSON:', row.question_json, e);
                    return null; // Ungültige Fragen ignorieren
                }
            })
            .filter(q => q !== null); // Ungültige Einträge entfernen

        if (parsedQuestions.length === 0) {
            return res.status(404).json({ message: 'Fragen gefunden, aber keine war gültiges JSON.' });
        }

        // 3. Erstelle das SurveyJS-JSON-Format mit jeder Frage als eigener Seite
        const surveyPages = parsedQuestions.map((questionObject: any, index: number) => ({
            name: `page${index + 1}`,
            elements: [questionObject] // Das geparste Objekt als Element einfügen
        }));

        // 4. Hole zusätzliche Umfrage-Metadaten (Titel, Beschreibung)
        // Dieser Schritt ist optional, aber nützlich für eine vollständige Rückgabe
        const [surveyDataRows] = await conn.execute(
            'SELECT survey_name, description FROM surveys WHERE id = ?',
            [surveyId]
        );
        const surveyData = Array.isArray(surveyDataRows) && surveyDataRows.length > 0 ? surveyDataRows[0] : {};


        res.status(200).json({
            // Nutze die dynamisch abgerufenen Metadaten oder Fallbacks
            title: surveyData.survey_name || "Feedback zur Anwendung",
            description: surveyData.description || "Bitte beantworten Sie die folgende Frage.",
            pages: surveyPages,
            showQuestionNumbers: "off",
            pageNextText: "Weiter",
            pagePrevText: "Zurück",
            completeText: "Umfrage abschließen"
        });

    } catch (error) {
        console.error("Fehler beim Abrufen der Fragen:", error);
        const errorMessage = (error instanceof Error) ? error.message : String(error);
        res.status(500).json({
            message: 'Fehler beim Abrufen der Umfragedaten.',
            error: errorMessage
        });
    } finally {
        if (conn) conn.release();
    }
}