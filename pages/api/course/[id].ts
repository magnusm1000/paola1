import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";


export default async function getCourseByID(req: NextApiRequest, res: NextApiResponse){
      res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    let conn;
    const pool = getPool()
    const { id } = req.query
    try{
        conn = await pool.getConnection()
        const rows = await conn.query("SELECT * FROM course WHERE id = ?", [id])
        const course = rows[0] ? rows[0] : false
        res.status(200).json({ course: course });

    } catch (err) {
        console.log('ERROR: '+err);
        res.status(500).json({ courses: false, error: err})
    } finally {
        if (conn) return conn.release();
    }
}