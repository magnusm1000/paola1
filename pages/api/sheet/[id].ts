import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";

export default async function getSheetByID(req: NextApiRequest, res: NextApiResponse){
  res.setHeader('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); // Erlaubt GET und OPTIONS
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    let conn;
    const pool = getPool()
    const {id} = req.query

    try{
        conn = await pool.getConnection()
        const rows = await conn.query("SELECT * FROM exercise_sheet WHERE id = ?", [id])
        const sheet = rows[0] ? rows[0] : false
        res.status(200).json({ sheet: sheet })
    }catch(err){
        console.log('Error: '+err)
        res.status(500).json({ sheet: false, error: err})
    }finally{
        if (conn) return conn.release()
    }
}