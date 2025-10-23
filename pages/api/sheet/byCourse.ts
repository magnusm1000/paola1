import { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../../utils/db'
import { Course, Exercise_Sheet } from '../../../types/db';

export default async function GET(req: NextApiRequest, res: NextApiResponse){
      res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    let conn;
    const pool = getPool()
    const {course_id} = req.query
    console.log(course_id)
    try{
        conn = await pool.getConnection()
        const sheets: Exercise_Sheet[] = await conn.query("SELECT * FROM `exercise_sheet` WHERE course_id = ?", course_id)
        res.status(200).json({ sheets: sheets })

    } catch (err) {
        console.log('ERROR: '+err)
        res.status(500).json({ sheets: false, error: err})
    } finally {
        if (conn) return conn.release()
    }
}