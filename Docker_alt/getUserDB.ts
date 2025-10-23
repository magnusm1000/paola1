import { User } from '../types/db'; // Pfad zu Ihrem User-Typ anpassen
import { getPool } from '../utils/db'; // Pfad zu Ihrer DB-Konfiguration anpassen

const pool = getPool();

/**
 * Sucht einen Benutzer anhand seiner SSO-ID in der Datenbank.
 * @param ssoLogin Die SSO-ID (z.B. eppn) des Benutzers.
 * @returns Das User-Objekt oder null, falls nicht gefunden.
 */
async function getUserBySSO(ssoLogin: string): Promise<User | null> {
    let user: User | null = null;
    let conn;
    try {
        conn = await pool.getConnection();
        // Verwenden Sie Backticks ` um sicherzustellen, dass 'user' kein SQL-Schlüsselwort-Konflikt erzeugt.
        const [rows]: [User[]] = await conn.query("SELECT * FROM `user` WHERE sso_id = ?", [ssoLogin]);
        user = rows.length > 0 ? rows[0] : null;
    } catch (err) {
        console.error('ERROR during getUserBySSO:', err);
        throw new Error("DB read error"); 
    } finally {
        if (conn) conn.release();
    }
    return user;
}

// -------------------------------------------------------------

/**
 * Erstellt einen neuen Benutzer in der Datenbank mit Standardwerten.
 * @param ssoLogin Die SSO-ID des neu zu erstellenden Benutzers.
 * @returns Das neu erstellte User-Objekt (mit DB-ID) oder null bei einem Fehler.
 */
async function createUser(ssoLogin: string): Promise<User | null> {
    let conn;
    try {
        conn = await pool.getConnection();
        const initialPreferences = JSON.stringify({ gamification: "true", gate: "true", data_sharing: "true" });

        // Führt den INSERT-Befehl aus.
        const [db_response]: any = await conn.query(
            "INSERT INTO `user` (sso_id, nickname, preferences, is_tutor) VALUES (?, ?, ?, ?) ",
            [ssoLogin, "User", initialPreferences, 0] // Fügen Sie nickname und is_tutor hinzu, falls in der DB erforderlich
        );

        if (db_response.affectedRows === 1) {
            const user: User = {
                id: Number(db_response.insertId),
                sso_id: ssoLogin,
                nickname: "User",
                preferences: initialPreferences, 
                is_tutor: 0
            };
            return user;
        }

    } catch (err) {
        // Prüfen auf UNIQUE-Constraint-Verletzungen, falls der User bereits existiert
        console.error('ERROR inserting user into database: ' + err);
        throw new Error("DB insert error"); 
    } finally {
        if (conn) conn.release();
    }
    return null;
}

// -------------------------------------------------------------

// 🔥 Der entscheidende Schritt: Exportiere die Funktionen als Named Exports
export { getUserBySSO, createUser };