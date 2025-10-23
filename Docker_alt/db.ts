// INFO: Depricated Database? Bitte prüfen

import mariadb from 'mariadb'
/*
const credentials = {
    host: "vahitahi.pms.ifi.lmu.de",
    port: 3306,
    user: "weigel",
    database: "weigel",
    password: "mLL4AZOJTcWMYK1glqMH"
}
    */
/*
const credentials = {
    host: "localhost", // "localhost" //127.0.0.1
    port: 3306,
    user: "root",
    database: "testdb",
    password: "root"
}
*/
const credentials = ({
    host: process.env.DB_HOST || "qelelevu.pms.ifi.lmu.de",
    user: process.env.DB_USER || "paola",
    port: 3306,
    database: process.env.DB_USER || "paola",
    password: process.env.DB_PASS || "XCtXfqglFfLMFCh.5o#Fa'",
    connectionLimit: 73
   
})

//TODO: check if global or globalThis should be used.
const pool = mariadb.createPool({
    host: credentials.host,
    port: Number(credentials.port),
    user: credentials.user,
    database: credentials.database,
    password: credentials.password,
    connectionLimit: 73
})

export const  getPool = () => {
   // console.log("Getting Pool for host "+ credentials.host)
    return pool
}
/*
const testConnection = async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        console.log("Connected to the database!");

        // Beispielabfrage
        const rows = await conn.query("SELECT 1 as val");
        console.log(rows); // [{val: 1}, meta: ...]
    } catch (err) {
        console.error("Error connecting to the database:", err);
    } finally {
        if (conn) conn.release(); // Verbindung freigeben
    }
};

// Testen der Verbindung
testConnection();
*/