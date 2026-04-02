import { NextApiRequest, NextApiResponse } from "next"
import { getPool } from "../../../utils/db"

export default async function POST(req: NextApiRequest, res: NextApiResponse){
      res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); // Erlaubt GET und OPTIONS
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    const {course_id, sheet_title, valid_from, valid_until} = req.body

    if (!course_id || !sheet_title) {
        return res.status(400).json({error: "course_id and sheet_title are required"})
    }

    if (typeof course_id !== 'number' || typeof sheet_title !== 'string'){
        return res.status(400).json({error: "Invalid data types for course_id or sheet_title"})
    }

    // TODO: authenticate user

    const pool = getPool()
    let conn

    try {
        conn = await pool.getConnection()

        const result = await conn.query(
            "INSERT INTO exercise_sheet (title, course_id, valid_from, valid_until) VALUES (?, ?, ?, ?)",
            [sheet_title, course_id, valid_from || null, valid_until || null]
        )
        
        if(result.affectedRows === 1) {
            res.status(200).json({
                message: "Sheet created successfully",
                sheet_id: result.insertId.toString()
            })
        } else {
            res.status(500).json({error: "Failed to create sheet"})
        }
    } catch (err) {
        console.error('Error inserting into database: ', err)
        res.status(500).json({error: 'Internal Server Error'})
    } finally {
        if (conn) conn.release()
    }
}