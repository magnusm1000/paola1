// pages/api/survey/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db';
import { Survey } from '../../../types/db';
import { getSurveys } from '../helpers/getSurvey';
//import  getUserBySSO from '../user/getbySSO';
import { getAuthenticatedUser } from '../../../utils/auth';
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // const origin = req.headers['origin'] || 'https://studie.tel.ifi.lmu.de'; 

res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de'); // Nicht '*'
res.setHeader('Access-Control-Allow-Credentials', 'true'); // WICHTIG
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); 

if (req.method === 'OPTIONS') return res.status(200).end();

// Cockie übergeben!
//const userCookie = req.cookies['user']
//const user = userCookie ? JSON.parse(userCookie) : null

const user = await getAuthenticatedUser(req);
    console.log("User in Survey[ID].ts", user?.sso_id)
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const userId = user.id;

if (!user) return res.status(401).json({ error: 'Nicht eingeloggt' })


  const { id } = req.query;
  const pool = getPool();
  let conn;

  const surveyId = parseInt(id as string, 10);
  if (isNaN(surveyId)) return res.status(400).json({ error: 'Ungültige Umfrage-ID' });

  try {
    console.log("SurveyID angefragt in [id]:", surveyId);
    conn = await pool.getConnection();

    const surveyRows = await conn.query(
      'SELECT id, survey_name, description FROM survey WHERE id = ? LIMIT 1',
      [surveyId]
    );
    // console.log(surveyRows)
    if (!Array.isArray(surveyRows) || surveyRows.length === 0) {
      return res.status(404).json({ error: 'Umfrage nicht gefunden' });
    }

    const survey = surveyRows[0];

    const questionRows = await conn.execute(
      'SELECT question_json FROM survey_questions WHERE survey_id = ?',
      [surveyId]
    );
    // console.log('SQL Query Result (Rows):', surveyRows, questionRows);
    const questions = questionRows.map((row: any) => row.question_json);

    return res.status(200).json({
      id: survey.id,
      survey_name: survey.survey_name,
      description: survey.description,
      question_json: questions,
    });
  } catch (error) {
    console.error('Fehler in /api/survey/[id]:', error);
    return res.status(500).json({ error: 'Serverfehler beim Laden der Umfrage' });
  } finally {
    if (conn) conn.release();
  }
}


/*
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  const { id } = req.query;
  const pool = getPool();
  let conn;

  // ID validieren und in Number konvertieren
  const surveyId = parseInt(id as string, 10);
  console.log("SurveyID", surveyId)
  if (isNaN(surveyId)) {
    return res.status(400).json({ error: 'Ungültige Umfrage-ID' });
  }

  try {
    conn = await pool.getConnection();
    const surveys = await getSurveys();
    //const surveyId = surveys[0].id; // Setzen Sie hier einen Standardnamen, die aktuelleste Umfrage
    // Umfrage abrufen
    const [surveyRows] = await conn.query(
      'SELECT id, survey_name, description FROM survey WHERE id = ? LIMIT 1',
      [surveyId]
    );
    // if (!Array.isArray(surveyRows) || surveyRows.length === 0) {
    //        return res.status(404).json({ error: 'Umfrage nicht gefunden' });
    //    }

    //if (surveys.length === 0) {
    //   return res.status(404).json({ error: 'Umfrage nicht gefunden' });
    // }
    //const survey = surveys[0];

    // Fragen abrufen
    const questionRows = await conn.execute(
      'SELECT question_json FROM survey_questions WHERE survey_id = ?',
      [surveyId]
    );
    // console.log('SQL Query Result (Rows):', surveyRows, questionRows);

    /*
            let questions;
            if (Array.isArray(questionRows)) {
                // Dies ist der Normalfall, wenn die Abfrage ein Array zurückgibt
                questions = questionRows.map((row: any) => row.question_json);
                console.log(`Es wurden ${questions.length} Fragen gefunden in Nummer${surveyId}.`);
            } else {
                // Dies ist der Fall, wenn nur eine Zeile zurückgegeben wird (ein einzelnes Objekt)
                // Wir erstellen ein Array mit diesem einen Objekt, um .map() zu ermöglichen
                questions = [questionRows].map((row: any) => row.question_json);
                console.log(`Es wurde nur ${questions.length} Fragen gefunden.`);
    
            }
    
            const surveyPages = questions.map((question: any, index: number) => ({
                name: `page${index + 1}`,
                elements: [question]
            }));
    
            res.status(200).json({
                title: surveys[0].survey_name ||"Feedback zur Anwendung",
                description: surveys[0].description||"Bitte beantworten Sie die folgende Frage.",
                pages: surveyPages,
                showQuestionNumbers: "off",
                pageNextText: "Weiter",
                pagePrevText: "Zurück",
                completeText: "Umfrage abschließen"
            }); */

/*
    // console.log("Fetched questions:", questionRows);
    const questions = Array.isArray(questionRows)
      ? questionRows.map((row: any) => row.question_json)
      : [];
    return res.status(200).json({
      ...surveyRows,
      question_json: questions,
    });

  } catch (error) {
    console.error('Fehler in /api/survey/[id]:', error);
    return res.status(500).json({ error: 'Serverfehler beim Laden der Umfrage' });
  } finally {
    if (conn) conn.release();
  }
}
*/