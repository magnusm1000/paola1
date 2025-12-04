import { NextApiRequest, NextApiResponse } from "next"
import { getPool } from "../../../utils/db"
import { getAuthenticatedUser } from "../../../utils/auth"

// Angenommen, Sie haben eine Tabelle 'hint_log' mit den Spalten:
// id, student_id, exercise_id, sheet_id, timestamp
// Sie können optional auch den Zeitpunkt des Klicks speichern (z.B. Date.now() / 1000)

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    // Erwartete Daten vom Frontend (aus der Timer-Komponente)
    const { exercise_id, sheet_id, timestamp } = req.body

    // 1. Validierung der Eingangsdaten
    if (!exercise_id || !sheet_id || !timestamp) {
        console.log("Missing parameters for hint click:", { exercise_id, sheet_id, timestamp })
        return res.status(400).json({ error: "exercise_id, sheet_id and timestamp are required" })
    }

    if (typeof exercise_id !== 'number' || typeof sheet_id !== 'number' || typeof timestamp !== 'number') {
        return res.status(400).json({ error: "Invalid data types for IDs or timestamp" })
    }

    // 2. Authentifizierung des Benutzers
    const user = await getAuthenticatedUser(req);
    
    if (!user) {
        return res.status(403).json({ error: "User authentication failed" })
    }

    const pool = getPool()
    let conn

    try {
        conn = await pool.getConnection()
        
        // 3. Speichern des Hint-Klicks in der Datenbank
        // Die Spalte 'timestamp' sollte hier den Klick-Zeitpunkt (als UNIXTIME) speichern.
        const result = await conn.query(
            "INSERT INTO hint_log (student_id, exercise_id, sheet_id, timestamp) VALUES (?, ?, ?, FROM_UNIXTIME(? / 1000))",
            [user.id, exercise_id, sheet_id, timestamp]
        )

        if (result.affectedRows === 1) {
            res.status(200).json({
                message: "Hint click logged successfully",
                logId: result.insertId.toString()
            })
        } else {
            res.status(500).json({ error: "Failed to log hint click" })
        }
    } catch (err) {
        console.error('Error inserting hint click into database: ', err)
        res.status(500).json({ error: 'Internal Server Error' })
    } finally {
        if (conn) conn.release()
    }
}