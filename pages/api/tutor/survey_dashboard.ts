import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db'; // Pfad zu Ihrer DB-Funktion
import { getAuthenticatedUser } from '../../../utils/auth'; // Kann für die Berechtigungsprüfung notwendig sein

// --- 1. Definierte Datenstrukturen (für das Frontend und Backend) ---

interface RawSurveyResult {
    results_json: string; // JSON-String, der die Antworten enthält
}

interface SurveyDefinitionRow {
    // Die ID wird für die Fehlermeldung verwendet, falls question_json fehlerhaft ist
    id: number;
    question_json: string; // Die JSON-Definition einer einzelnen Frage (z.B. {"type":"comment", "name":"..."})
}

interface RawSurveyQuestion {
    question_name: string; // Eindeutiger Name (z.B. 'feedback-freitext')
    question_text: string; // Der Text der Frage
    question_type: 'rating' | 'choice' | 'text'; // Der Typ der Frage
}

// Die finale, aggregierte Struktur für das Frontend
interface QuestionResult {
    questionName: string;
    questionText: string;
    type: 'rating' | 'choice' | 'text';
    totalResponses: number;
    numericData?: {
        average: number;
        distribution: Record<string, number>;
    };
    textData?: string[];
}

// --- 2. Haupt-API-Handler ---

export default async function handler(req: NextApiRequest, res: NextApiResponse<QuestionResult[] | { message: string }>) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const { surveyId } = req.query;

    // 1. Authentifizierung: Wer fragt an?
    const user = await getAuthenticatedUser(req);
    // Prüfen, ob der User eingeloggt ist und ein Tutor ist
    if (!user || !user.is_tutor) { 
        return res.status(403).json({ message: 'Nur Tutoren können diese Ergebnisse einsehen.' });
    }

    const tutorId = user.id; // Die ID des Tutors aus dem Auth-Objekt
    const sId = parseInt(surveyId as string);

    if (isNaN(sId)) {
        return res.status(400).json({ message: 'Ungültige surveyId.' });
    }

    let conn;
    try {
        const pool = getPool();
        conn = await pool.getConnection();

        // A. Fragen abrufen
        const rawQuestionsResult = await conn.execute(
            'SELECT id, question_json FROM survey_questions WHERE survey_id = ?',
            [sId]
        );
        const rawQuestions: SurveyDefinitionRow[] = rawQuestionsResult as SurveyDefinitionRow[];

        //console.log(`Gefundene Fragen für Umfrage ${id}:`, [rawQuestions], surveyId);
        // B. Verarbeite die JSONs, um die Fragedetails zu extrahieren
        const questions: RawSurveyQuestion[] = [];
        for (const rawQ of rawQuestions) {
            try {
                const qDef = JSON.parse(rawQ.question_json);
                
                if (qDef.name && qDef.title && qDef.type) {
                    questions.push({
                        question_name: qDef.name,
                        question_text: qDef.title,
                        // Mappen des Typs:
                        question_type: (qDef.type === 'comment' || qDef.type === 'text') ? 'text' : 
                                       (qDef.type === 'radiogroup' || qDef.type === 'rating' || qDef.type === 'dropdown' || qDef.type === 'matrix') ? 'rating' : 
                                       'choice',
                    });
                }
            } catch (e) {
                console.error(`Fehler beim Parsen der Frage-JSON (ID: ${rawQ.id}):`, e);
            }
        }
        
        if (questions.length === 0) {
            return res.status(404).json({ message: 'Keine gültigen Fragen für diese Umfrage gefunden.' });
        }


      // C. Ergebnisse abrufen - JETZT GEFILTERT NACH TUTOR-CODE
        // Wir verknüpfen survey_results mit survey_codes, 
        // um sicherzustellen, dass nur Ergebnisse kommen, die über den Code dieses Tutors generiert wurden.
      const rawResults = await conn.execute(
    `
    SELECT 
        r.results_json 
    FROM 
        survey_results r
    INNER JOIN survey_codes c ON r.survey_code = c.code
    INNER JOIN (
        -- Finde die neueste Antwort pro Student UND pro Tutor-Code
        SELECT 
            user_id, 
            survey_code,
            MAX(submitted_at) AS max_submitted_at
        FROM 
            survey_results
        WHERE 
            survey_id = ? 
        GROUP BY 
            user_id, survey_code
    ) AS latest_r 
    ON 
        r.user_id = latest_r.user_id AND 
        r.survey_code = latest_r.survey_code AND -- Wichtig für Eindeutigkeit
        r.submitted_at = latest_r.max_submitted_at
    WHERE
        r.survey_id = ? 
        AND c.user_id = ? -- Filter auf den eingeloggten Tutor
    `, 
    [sId, sId, tutorId] 
);

        const results: RawSurveyResult[] = rawResults as RawSurveyResult[];
       

        // 4. Datenaggregation
       // console.log(`Gefundene Ergebnisse für Umfrage ${id}:`, results.length);

        const numericSums = new Map<string, number>();
        const numericCounts = new Map<string, number>();

        // Initialisiere die aggregierte Struktur basierend auf den gefundenen Fragen
        const aggregationMap = new Map<string, QuestionResult>();
        for (const q of questions) {
            aggregationMap.set(q.question_name, {
                questionName: q.question_name,
                questionText: q.question_text,
                type: q.question_type,
                totalResponses: 0,
                numericData: (q.question_type !== 'text' ? { average: 0, distribution: {} } : undefined),
                textData: (q.question_type === 'text' ? [] : undefined),
            });
            if (q.question_type !== 'text') {
                numericSums.set(q.question_name, 0);
                numericCounts.set(q.question_name, 0);
            }
        }
      
        // console.log("Initialisierte Aggregationsstruktur:", Array.from(aggregationMap.values()));
        // Verarbeite jede Ergebnis-JSON
        for (const result of results) {
          
                try {
        let answers: any;

        // 1. Prüfe, ob es bereits ein Objekt ist (häufigste Lösung)
        if (typeof result.results_json === 'object' && result.results_json !== null) {
            answers = result.results_json;
        } 
        // 2. Wenn es ein String ist, versuche zu parsen
        else if (typeof result.results_json === 'string') {
            answers = JSON.parse(result.results_json);
        } else {
            // Unbekannter Typ oder null, überspringe diesen Eintrag
            console.warn("results_json hat einen unerwarteten Typ:", typeof result.results_json);
            continue; 
        }
              //  console.log("Verarbeite Antworten:", answers);
                for (const [questionName, answer] of Object.entries(answers)) {
    const agg = aggregationMap.get(questionName);

    if (agg) {
        // Die Gesamtzahl der Antworten wird pro ausgefülltem Formular nur einmal hochgezählt
        // Hier zählen wir nur die Formular-Einreichung, nicht die einzelnen Optionen.
        agg.totalResponses++;
        
        // --- NEUER BLOCK: Behandlung von Array-Antworten (Mehrfachauswahl) ---
        let answersToProcess: any[] = [];
        
        if (Array.isArray(answer)) {
            // Wenn die Antwort ein Array ist (z.B. 'used-frameworks': ['Angular', 'Vue.js'])
            answersToProcess = answer;
        } else {
            // Wenn die Antwort ein einfacher Wert ist (String, Zahl, etc.)
            answersToProcess = [answer];
        }
        // --- ENDE NEUER BLOCK ---

        // Iteriere jetzt über die (einzelnen oder mehreren) Antworten dieses Fragen-Typs
        for (const singleAnswer of answersToProcess) {
            
            if (agg.type === 'text' && typeof singleAnswer === 'string' && agg.textData) {
                // Textfragen: Speichere die Antwort
                // Hier wird nur die erste Antwort des Arrays gespeichert, falls Textfragen fälschlicherweise
                // als Array gespeichert wurden, aber typischerweise nur ein String erwartet wird.
                // In SurveyJS ist 'comment' (text) immer ein einzelner String.
                if (answersToProcess.length === 1) {
                    agg.textData.push(singleAnswer);
                }

            } else if (agg.numericData) {
                // Numerische/Auswahlfragen
                const answerKey = String(singleAnswer); 
                const numericValue = parseFloat(answerKey);
                
                // Aktualisiere die Distribution
                // Jede Option im Array wird als einzelne Stimme gezählt
                agg.numericData.distribution[answerKey] = (agg.numericData.distribution[answerKey] || 0) + 1;
                
                // Verwende separate Maps zur Berechnung
                if (!isNaN(numericValue)) {
                    // WICHTIG: Die Summe und der Count sollten hier nur erhöht werden,
                    // wenn es sich um einen numerischen Typ handelt, der einen Durchschnitt ergibt (Rating).
                    // Bei Mehrfachauswahl (Checkboxes) sollte man den Durchschnittswert ignorieren,
                    // aber da wir nicht den spezifischen SurveyJS-Typ hier haben, behandeln wir es als numerisch
                    // falls es parsen lässt (z.B. 1, 2, 3).
                    
                    const currentSum = numericSums.get(questionName)!;
                    const currentCount = numericCounts.get(questionName)!;
                    
                    numericSums.set(questionName, currentSum + numericValue);
                    numericCounts.set(questionName, currentCount + 1);
                }
            }
        } // Ende der singleAnswer Schleife
        // WICHTIG: Die totalResponses Zählung bleibt außerhalb der singleAnswer Schleife,
        // da sie die Anzahl der Umfrageteilnahmen (nicht der angeklickten Optionen) misst.
    }
}
            } catch (e) {
                console.error(`Fehler beim Parsen einer results_json: ${e}`);
            }
        }

        // 5. Finalisierung des Durchschnitts
        const finalResults: QuestionResult[] = Array.from(aggregationMap.values()).map(agg => {
            const questionName = agg.questionName;

            if (agg.numericData && agg.type !== 'text') {
                const sum = numericSums.get(questionName) || 0;
                const count = numericCounts.get(questionName) || 0;
                
                // Berechne den Durchschnitt
                agg.numericData.average = count > 0 
                    ? sum / count 
                    : 0;
            }
            return agg;
        });

        res.status(200).json(finalResults);

    } catch (error) {
        console.error("Fehler im Survey Dashboard API:", error);
        res.status(500).json({ message: 'Internal Server Error beim Abrufen der Ergebnisse.' });
    } finally {
        if (conn) conn.release();
    }
}