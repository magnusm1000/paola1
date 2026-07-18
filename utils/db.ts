import mariadb from "mariadb";

// Der Pool wird auf globalThis zwischengespeichert. Ohne dies legt der Next.js
// Dev-Hot-Reload bei jeder Neukompilierung einen NEUEN Pool (je 5 Verbindungen)
// an, ohne den alten zu schließen -> die Verbindungen stapeln sich, bis MariaDB
// mit "Too many connections" (Fehler 1040) ablehnt. Mit dem Singleton wird über
// alle Reloads hinweg genau ein Pool wiederverwendet.
const globalForDb = globalThis as unknown as { _mariadbPool?: mariadb.Pool };

const pool =
  globalForDb._mariadbPool ??
  mariadb.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    // port: process.env.DB_PORT || 3306, // nötig?
    user: process.env.DB_USER || "root",
    database: process.env.DB_NAME || "testdb", //
    password: process.env.DB_PASS || "root",
    connectionLimit: 5,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb._mariadbPool = pool;
}

export const getPool = () => {
  // console.log("Getting Pool for host "+ pool.query)
  // console.log("Getting Pool for host "+ pool.query)
  // console.log("DB_HOST used:", process.env.DB_HOST); // <-- HILFREICHER DEBUG LOG
  return pool;
};
