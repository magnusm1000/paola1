import { NextApiRequest, NextApiResponse } from "next";
import getUser from "../helpers/getUser";
//import { User } from "../../../types/db";
import { User } from "react-feather";
// routes/user.js (Beispiel)
const express = require('express');
const router = express.Router();
const pool = require('../db'); // Deine Datenbankverbindung

router.get('/sheets', async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    // TODO: Hole die tatsächliche Nutzer-ID aus dem Request (z.B. aus req.user nach Authentifizierung)
    const studentId = User; // Platzhalter, ersetze dies durch die echte Nutzer-ID

    
    const query = `
      SELECT es.id, es.title
      FROM exercise_sheet es
      JOIN study_log sl ON es.id = sl.sheet_id
      WHERE sl.student_id = $1;
    `;

    const result = await pool.query(query, [studentId]);

    // Die Ergebnisse sind normalerweise ein Array von Objekten
    const assignedSheets = result.rows.map((row: { id: any; title: any; }) => ({
      id: row.id,
      title: row.title
    }));

    res.json(assignedSheets); // Sende die Daten als JSON zurück

  } catch (error) {
    console.error('Fehler beim Abrufen der zugewiesenen Sheets:', error);
    res.status(500).json({ error: 'Interner Serverfehler' });
  }
});

module.exports = router;

// In deiner Hauptserverdatei (z.B. app.js oder index.js):
// const userRoutes = require('./routes/user');
// app.use('/api/user', userRoutes);
