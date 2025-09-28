import { NextApiRequest, NextApiResponse } from 'next';
// Der Pfad zu Ihrer Service-Datei (Anpassung, falls nötig)
import { getSurveys } from '../helpers/getSurvey'; 

// DIESE FUNKTION MUSS ALS DEFAULT EXPORT VORHANDEN SEIN!
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
    if (req.method !== 'GET') {
        // Beschränkt die Route auf GET-Anfragen
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    try {
        // Ruft die Daten über den Service ab (wird in der Server-Konsole geloggt)
        const surveys = await getSurveys();

        // Sendet die Daten als JSON zurück (wird vom Client empfangen)
        res.status(200).json(surveys);
    } catch (error) {
        // Loggt den Fehler in die Server-Konsole
        console.error('API Error: Fehler beim Abrufen der Umfragen-Daten:', error);
        
        // Sendet einen allgemeinen Fehlerstatus an den Client
        res.status(500).json({ message: 'Internal Server Error beim Abrufen der Umfragen.' });
    }
}
