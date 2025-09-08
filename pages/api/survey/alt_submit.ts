// pages/api/survey/submit.ts
import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    // In einer echten Anwendung: Validieren Sie die Daten und speichern Sie sie in Ihrer Datenbank.
    const surveyData = req.body;
    
    console.log('Eingegangene Umfragedaten:', surveyData);

    // Hier könnten Sie z.B. eine Funktion aufrufen, die in die Datenbank schreibt:
    // await saveSurveyResults(surveyData);

    res.status(200).json({ message: 'Umfrage erfolgreich empfangen!', data: surveyData });
  } else {
    // Nur POST-Anfragen erlauben
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
