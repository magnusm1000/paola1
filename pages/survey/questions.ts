// pages/api/survey/questions.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../utils/db'; // Pfad zu Ihrer DB-Verbindung

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();

        // SQL-Abfrage, um alle Fragen für eine bestimmte Umfrage zu holen
        const [rows] = await conn.execute(
            'SELECT question_json FROM survey_questions WHERE survey_name = ?',
            ['FeedbackzurAnwendung'] // Hier den Namen Ihrer Umfrage angeben
        );

        // Extrahieren Sie die JSON-Daten und parsen Sie sie
        const questions = rows.map((row: any) => row.question_json);

        res.status(200).json({
            title: "Feedback zur Anwendung",
            description: "Bitte nehmen Sie sich einen Moment Zeit, um uns Ihre Meinung mitzuteilen. Ihr Feedback hilft uns, die Anwendung zu verbessern.",
            pages: [{
                name: "page1",
                elements: questions
            }],
            // Rest der Umfragekonfiguration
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
}