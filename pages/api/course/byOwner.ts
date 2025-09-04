import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db'
import { Course, User } from '../../../types/db';
import getUser from '../helpers/getUser';

export default async function GET(req: NextApiRequest, res: NextApiResponse) {
    let conn;
    const pool = getPool()
    let user: User | null = null
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user'])
    }else {
        user = await getUser("armin@lmu.de")
    }

    if (user) {
        try {
            conn = await pool.getConnection()
            const courses: Course[] = await conn.query("SELECT * FROM `course` WHERE owner_id = ?", [user.id])
            res.status(200).json({ courses: courses })

        } catch (err) {
            console.log(`Problem connecting to Database on ${process.env.DB_HOST} - Error:`)
            console.log(err)
            res.status(500).json({ courses: false, error: err })
        } finally {
            if (conn) return conn.release()
        }
    } else {
        res.status(403).json({ sheets: false, error: "User authentication failed" })
    }
}