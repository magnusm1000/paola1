import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { User } from "../../../types/db";
import getUser from "../helpers/getUser";

export default async function DELETE(req: NextApiRequest, res: NextApiResponse) {
    const pool = getPool();
    let conn;
    const { course_id } = req.body;
    let user: User | null = null;

    // Authentifizierung des Nutzers über den 'remote-user' Header
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user']);
    } else {
        // Fallback-Nutzer für Entwicklungszwecke oder wenn kein Header vorhanden ist
        user = await getUser("armin@lmu.de");
    }

    if (user) {
        if (!course_id) {
            res.status(400).json({ error: "Missing 'course_id' in request body." });
            return;
        }

        try {
            conn = await pool.getConnection();

            // SQL-Abfrage, um den Kurs zu löschen.
            // Die WHERE-Klausel stellt sicher, dass nur der Kurs gelöscht wird, der dem
            // angemeldeten Benutzer gehört, was eine wichtige Sicherheitsmaßnahme ist.
            const db_response = await conn.query(
                "DELETE FROM course WHERE id = ? AND owner_id = ?",
                [course_id, user.id]
            );

            if (db_response.affectedRows === 1) {
                res.status(200).json({
                    message: `Course with ID "${course_id}" deleted successfully.`,
                });
            } else {
                // Wenn affectedRows 0 ist, wurde entweder kein Kurs mit dieser ID gefunden
                // oder der Kurs gehört nicht dem authentifizierten Nutzer.
                res.status(404).json({ error: "Course not found or user not authorized to delete it." });
            }

        } catch (err) {
            console.error('ERROR deleting course from database: ', err);
            res.status(500).json({ error: "Failed to delete course." });
        } finally {
            if (conn) conn.release();
        }
    } else {
        res.status(403).json({ error: "User authentication failed." });
    }
}
