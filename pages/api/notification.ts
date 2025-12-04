import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../utils/db'; // Passt Ihren Pfad an
// import { getAuthenticatedUser } from '../../utils/auth'; // AUTH ist hier optional/nicht nötig

// Definiert den erwarteten Rückgabetyp für die Benachrichtigung
type NotificationResult = {
    isActive: boolean;
    text: string | null;
    bgColor: string | null;
    textColor: string | null;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<NotificationResult | { message: string }>) {
    // 1. Nur GET-Anfragen sind für das Abrufen der aktiven Benachrichtigung erlaubt
    if (req.method !== 'GET') {
        res.setHeader('Allow', ['GET']);
        return res.status(405).json({ message: `Method ${req.method} Not Allowed` });
    }

    let conn;

    try {
        const pool = getPool();
        conn = await pool.getConnection();

        // 2. SQL-Abfrage: Holt die EINE aktive Benachrichtigung
        // Die Abfrage selektiert die Felder und benennt sie um, um sie dem Frontend-Typ anzupassen.
        const [rows]: [any[], any] = await conn.execute(
            `SELECT 
                text_content AS text, 
                background_color AS bgColor, 
                text_color AS textColor
            FROM 
                notification
            WHERE 
                is_active = TRUE
            ORDER BY created_at DESC -- Nimmt die neueste aktive Benachrichtigung
            LIMIT 1`
        );

        // 3. Ergebnis verarbeiten
        if (rows && rows.length > 0) {
            const activeNotif = rows[0];
            
            // Sendet die aktive Benachrichtigung zurück
            return res.status(200).json({
                isActive: true,
                text: activeNotif.text,
                bgColor: activeNotif.bgColor,
                textColor: activeNotif.textColor,
            } as NotificationResult);
            
        } else {
            // Keine aktive Benachrichtigung gefunden
            return res.status(200).json({
                isActive: false,
                text: null,
                bgColor: null,
                textColor: null,
            } as NotificationResult);
        }

    } catch (error) {
        console.error('API Error /api/notification:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}