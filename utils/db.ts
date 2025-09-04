import mariadb from 'mariadb'

// ToDo: Create a connection pool
//TODO: check if global or globalThis should be used.
/*const pool = mariadb.createPool({
    host: process.env.DB_HOST || "vahitahi.pms.ifi.lmu.de",
    user: process.env.DB_USER || "weigel",
    database: process.env.DB_USER || "weigel",
    password: process.env.DB_PASS || "mLL4AZOJTcWMYK1glqMH",
    connectionLimit: 73
   
})
*/
// lokal verbinden?
const pool = mariadb.createPool({
    host: process.env.DB_HOST || "localhost", 
   // port: process.env.DB_PORT || 3306, // nötig?
    user: process.env.DB_USER || "root",
    database: process.env.DB_NAME || "testdb", //
    password: process.env.DB_PASS || "root",
    connectionLimit: 5
})


export const  getPool = () => {
   // console.log("Getting Pool for host "+ pool.query)
    return pool
}