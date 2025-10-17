import mariadb from 'mariadb'

// ToDo: Create a connection pool
//TODO: check if global or globalThis should be used.
// Für Produktives System einsetzen
const pool = mariadb.createPool({
    host: process.env.DB_HOST || "qelelevu.pms.ifi.lmu.de",
    user: process.env.DB_USER || "paola",
    database: process.env.DB_USER || "paola",
    password: process.env.DB_PASS || "XCtXfqglFfLMFCh.5o#Fa'",
    connectionLimit: 73
   
})

// lokal verbinden? Für Development nutzen
/*
const pool = mariadb.createPool({
    host: process.env.DB_HOST || "localhost", 
   // port: process.env.DB_PORT || 3306, // nötig?
    user: process.env.DB_USER || "root",
    database: process.env.DB_NAME || "testdb", //
    password: process.env.DB_PASS || "root",
    connectionLimit: 5
})
*/

export const  getPool = () => {
   // console.log("Getting Pool for host "+ pool.query)
   // console.log("Getting Pool for host "+ pool.query)
   //  console.log("DB_HOST used:", process.env.DB_HOST); // <-- HILFREICHER DEBUG LOG
    return pool
}