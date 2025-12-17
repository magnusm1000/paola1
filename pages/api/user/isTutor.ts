// pages/api/user/isTutor.ts

import { NextApiRequest, NextApiResponse } from "next";
import { User } from "../../../types/db";
import { getAuthenticatedUser } from "../../../utils/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    // CORS Header für die LMU-Umgebung
    res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Preflight-Check für OPTIONS Anfragen
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // Authentifizierung über deine Hilfsfunktion
        const user = await getAuthenticatedUser(req);

        // Debug Log
        console.log(`Tutor-Check für: ${user?.sso_id} -> Result: ${!!user?.is_tutor}`);

        // Wir geben explizit true oder false zurück
        // !! wandelt den Wert (1, 0, null) sicher in ein Boolean um
        return res.status(200).json({ 
            isTutor: !!user?.is_tutor 
        });

    } catch (error) {
        console.error('API Error in isTutor:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}