import mariadb from "mariadb";
import type { Pool } from "mariadb";

// Pool als Singleton über globalThis cachen. Next.js evaluiert dieses Modul im
// Dev-Modus bei jedem Fast Refresh neu; ohne diesen Cache entstünde jedes Mal ein
// neuer Pool (je connectionLimit Verbindungen), während die alten nie geschlossen
// werden -> nach wenigen Minuten "Too many connections" (ER_CON_COUNT_ERROR).
const globalForDb = globalThis as unknown as { _mariadbPool?: Pool };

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

// Nur außerhalb der Produktion global cachen: im Prod-Build wird das Modul ohnehin
// nur einmal geladen, dort ist kein globaler Zustand nötig.
if (process.env.NODE_ENV !== "production") {
  globalForDb._mariadbPool = pool;
}

export const getPool = () => {
  // console.log("Getting Pool for host "+ pool.query)
  // console.log("Getting Pool for host "+ pool.query)
  // console.log("DB_HOST used:", process.env.DB_HOST); // <-- HILFREICHER DEBUG LOG
  return pool;
};
