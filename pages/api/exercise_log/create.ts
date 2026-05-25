/*import { NextApiRequest, NextApiResponse } from "next"
import { getPool } from "../../../utils/db"
import { User } from "../../../types/db"
import getUser from "../helpers/getUser"
import { PoolConnection } from "mariadb"
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary


export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    const { exercise_id, answers, notes } = req.body

    if (!exercise_id || !answers ) {
        return res.status(400).json({ error: "exercise_id and answers are required" })
    }

    if (typeof exercise_id !== 'number' || typeof answers !== 'object' || (notes && typeof notes !== 'string')) {
        return res.status(400).json({ error: "Invalid data types for exercise_id, answers or notes" })
    }

    let user: User | null = null
    try {
        user = await getAuthenticatedUser(req);
       
    } catch (error) {
        console.error("Authentication error:", error);
        return res.status(500).json({ error: 'User authentication failed' });
    }


    ifF (user) {
        const pool = getPool()
        let conn: PoolConnection | undefined;

        try {
            conn = await pool.getConnection()
            const answersString = JSON.stringify(answers);

            // Check if a log entry already exists
            const existingLog = await conn.query(
                "SELECT id FROM exercise_log WHERE student_id = ? AND exercise_id = ?",
                [user.id, exercise_id]
            );

            if (existingLog && existingLog.length > 0) {
                // Update existing log
                const result = await conn.query(
                    "UPDATE exercise_log SET answers = ?, notes = ?, correct = ? WHERE id = ?",
                    [answersString, notes || '', false, existingLog[0].id]
                );
                if (result.affectedRows === 1) {
                    res.status(200).json({ message: "Mood log updated successfully" });
                } else {
                    res.status(500).json({ error: "Failed to update mood log" });
                }
            } else {
                // Insert new log
                const result = await conn.query(
                    "INSERT INTO exercise_log (student_id, exercise_id, answers, notes, correct) VALUES (?, ?, ?, ?, ?)",
                    [user.id, exercise_id, answersString, notes || '', false]
                );

                if (result.affectedRows === 1) {
                    res.status(201).json({
                        message: "Mood log created successfully",
                        insertId: result.insertId
                    });
                } else {
                    res.status(500).json({ error: "Failed to create mood log" });
                }
            }
        } catch (err) {
            console.error('Error with database operation: ', err)
            res.status(500).json({ error: 'Internal Server Error' })
        } finally {
            if (conn) conn.release()
        }

    } else {
        res.status(403).json({ error: "User not found" })
    }
} */

// Alter code
import { NextApiRequest, NextApiResponse } from "next"
import { getPool } from "../../../utils/db"
import { User } from "../../../types/db"
import getUser from "../helpers/getUser"
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary

export default async function POST(req: NextApiRequest, res: NextApiResponse) {
    const { exercise_id, answers, notes } = req.body

    if (!exercise_id || !answers ) {
        return res.status(400).json({ error: "start, end and exercise_id are required" })
    }

    if (typeof exercise_id !== 'number' || typeof answers !== 'string' || (notes && typeof notes !== 'string')) {
        return res.status(400).json({ error: "Invalid data types for exercise_id, answers or notes" })
    }

     const user = await getAuthenticatedUser(req);
    

    if (user) {
        const pool = getPool()
        let conn

        try {
            conn = await pool.getConnection()

            // Vorhandenen Log finden -> aktualisieren statt neuen Datensatz anlegen (kein Duplikat)
            const existingLog = await conn.query(
                "SELECT id FROM exercise_log WHERE student_id = ? AND exercise_id = ?",
                [user.id, exercise_id]
            )

            if (existingLog && existingLog.length > 0) {
                // correct bleibt unverändert; nur answers/notes aktualisieren
                await conn.query(
                    "UPDATE exercise_log SET answers = ?, notes = ? WHERE id = ?",
                    [answers, notes || '', existingLog[0].id]
                )
                return res.status(200).json({ message: "Mood log updated successfully" })
            }

            const result = await conn.query(
                "INSERT INTO exercise_log (student_id, exercise_id, answers, notes, correct) VALUES (?, ?, ?, ?, ?)",
                [user.id, exercise_id, answers, notes || '', false]
            )

            if (result.affectedRows === 1) {
                res.status(200).json({
                    message: "Study time logged successfully (exercise log create.ts)",
                    sheet_id: result.insertId.toString()
                })
            } else {
                res.status(500).json({ error: "Failed to log study time" })
            }
        } catch (err) {
            console.error('Error inserting into database: ', err)
            res.status(500).json({ error: 'Internal Server Error' })
        } finally {
            if (conn) conn.release()
        }

    } else {
        res.status(403).json({ sheets: false, error: "User authentication failed" })
    }
} 
