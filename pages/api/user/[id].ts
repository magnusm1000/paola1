// pages/api/sheets-by-student/[studentId].ts
// TODO: Pfad anpassen, wenn nötig
import type { NextApiRequest, NextApiResponse } from 'next';
import mariadb from 'mariadb';
import { getPool } from '../../../utils/db';
import { User } from '../../../types/db';
import getUser from '../helpers/getUser';
import { PoolConnection } from 'mariadb';

const pool = getPool()

/*const pool = mariadb.createPool({
    host: 'your_host', // Ihr Datenbank-Host
    user: 'your_user', // Ihr Datenbank-Benutzer
    password: 'your_password', // Ihr Datenbank-Passwort
    database: 'your_database', // Ihr Datenbankname
    connectionLimit: 5
});*/

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { studentId } = req.query;

    if (!studentId || typeof studentId !== 'string') {
        return res.status(400).json({ error: 'Student ID is required' });
        }

    let conn;
    try {
        conn = await pool.getConnection();
        console.log(`Fetching sheets for student ID: ${studentId}`);
        // Führen Sie die Abfrage aus
        const [rows] = await conn.query(
            `SELECT DISTINCT es.id, es.title
            FROM study_log sl
            INNER JOIN exercise_sheet es ON sl.sheet_id = es.id
            WHERE sl.student_id = ?`, 
            [studentId]
        );

        // Die Abfrage gibt ein Array von Objekten zurück, z.B. [{ id: 1, title: 'Sheet A' }, ...]
        const sheets = rows.map((row: any) => ({
            id: row.id,
            title: row.title
        }));
        console.log(`Fetched ${sheets.length} sheets for student ID ${studentId}.`);
        res.status(200).json({ sheets });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        if (conn) conn.release();
    }
}