import type { NextApiRequest, NextApiResponse } from 'next';
import { User } from '../../../types/db';
import { getPool } from '../../../utils/db';

const pool = getPool()

async function getUserBySSO(ssoLogin: string): Promise<User | null> {
    let user: User | null = null
    let conn
    try {
        conn = await pool.getConnection()
        console.log("ssoLogin gefunden:", ssoLogin)
        // **Achtung: 'user' ist oft ein reserviertes Wort in SQL. Verwenden Sie Backticks, falls nötig.**
        const rows = await conn.query("SELECT * FROM `user` WHERE sso_id = ?", [ssoLogin])
        user = rows[0] ? rows[0] : null
        console.log("USER in getbySS0:", user)
    } catch (err) {
        // Loggen Sie den Fehler und werfen Sie ihn erneut, damit er im Handler gefangen wird.
        console.error('ERROR during getUserBySSO:', err)
        throw new Error("DB read error"); // Werfen, um den 500er-Status zu triggern
    } finally {
        if (conn) conn.release()
    }

    return user
}

async function createUser(ssoLogin: string): Promise<User | null> {
    let conn
    try {
        conn = await pool.getConnection()
        const initialPreferences = JSON.stringify({ gamification: "true", gate: "true", data_sharing: "true" });

        const db_response = await conn.query(
            // Fügen Sie die initialen Präferenzen direkt als JSON-String ein
            "INSERT INTO `user` (sso_id, preferences) VALUES (?, ?) ",
            [ssoLogin, initialPreferences]
        )

        if (db_response.affectedRows === 1) {
            const user: User = {
                id: Number(db_response.insertId),
                sso_id: ssoLogin,
                nickname: "User",
                // HINWEIS: Dies muss ein valider JSON-String sein, wenn Sie es im Frontend parsen.
                preferences: initialPreferences, 
                is_tutor: 0
            }
            console.log("Neuer Benutzer erstellt:", user.sso_id)
            return user
        }

    } catch (err) {
        console.error('ERROR inserting user into database: ' + err)
        throw new Error("DB insert error"); // Werfen, um den 500er-Status zu triggern
    } finally {
        if (conn) conn.release()
    }
    return null
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'POST') {
        const { ssoLogin } = req.body;

        if (!ssoLogin) {
            return res.status(400).json({ error: 'SSO login is required.' });
        }




        try {
            let user = await getUserBySSO(ssoLogin);

            if (!user) {
                user = await createUser(ssoLogin);
            }
            
            // Wenn nach dem Lesen/Erstellen immer noch kein Benutzer vorhanden ist (z.B. Fehler beim Erstellen)
            if (!user) {
                return res.status(500).json({ error: 'User creation failed unexpectedly.' });
            }
 
            return res.status(200).json(user);

        } catch (dbError) {
            // Fängt alle Fehler von getUserBySSO oder createUser ab.
            // Dies ist der Punkt, der den 500er an die Middleware zurücksendet.
            console.error('Unhandled DB Error in user handler:', dbError);
            return res.status(500).json({ error: 'Internal database error during authentication.' });
        }
        
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}