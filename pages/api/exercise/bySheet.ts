import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { Exercise } from "../../../types/db";

export default async function GetExercisesBySheet(req: NextApiRequest, res: NextApiResponse){
      res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); // Erlaubt GET und OPTIONS
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    let conn
    const pool = getPool()
    const {sheet_id} = req.query

    try{
        conn = await pool.getConnection()
        const exercises: Exercise[] = await conn.query("SELECT * FROM `exercise` WHERE sheet_id = ?", sheet_id)
        res.status(200).json({ exercises: exercises})
    }catch(err){
        console.log('ERROR: '+err)
        res.status(500).json({ sheets: false, error: err})
    }finally{
        if (conn) return conn.release()
    }
}