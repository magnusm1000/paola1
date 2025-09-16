import { getPool } from '../../../utils/db';

const pool = getPool();

async function getLatestSheet(studentId: number): Promise<number | null> {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query(
            `SELECT sheet_id 
             FROM study_log 
             WHERE student_id = ? 
             ORDER BY end DESC 
             LIMIT 1`,
            [studentId]
        );
        return rows[0]?.sheet_id || null;
    } catch (err) {
        console.log('ERROR: ', err);
    } finally {
        if (conn) conn.release();
    }
    return null;
}

async function getSheet(studentId: number): Promise<number | null> {
    const latestSheet = await getLatestSheet(studentId);

    if (latestSheet) {
        return latestSheet;
    }

    // Fallback logic: Get the most recent sheet from past weeks if no recent entry exists
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query(
            `SELECT id 
             FROM sheet 
             WHERE created_at <= NOW() - INTERVAL 1 WEEK 
             ORDER BY created_at DESC 
             LIMIT 1`
        );
        return rows[0]?.id || null;
    } catch (err) {
        console.log('ERROR: ', err);
    } finally {
        if (conn) conn.release();
    }

    return null;
}

export default getSheet;