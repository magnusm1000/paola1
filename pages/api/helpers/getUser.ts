import { User } from "../../../types/db";
import { getPool } from "../../../utils/db";

const pool = getPool();

async function getUserBySSO(ssoLogin: string): Promise<User | null> {
  let user: User | null = null;
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query("SELECT id, sso_id, nickname, is_tutor FROM `user` WHERE sso_id = ?", [ssoLogin]);
    user = rows[0] ? rows[0] : null;
  } catch (err) {
    console.log("ERROR: ", err);
  } finally {
    if (conn) conn.release();
  }

  return user;
}

async function createUser(ssoLogin: string): Promise<User | null> {
  let conn;
  try {
    conn = await pool.getConnection();
    const db_response = await conn.query("INSERT INTO `user` (sso_id) VALUES (?)", [ssoLogin]);

    if (db_response.affectedRows === 1) {
      const newId = Number(db_response.insertId);
      // Default-Preferences anlegen, damit jeder User eine 1:1-Zeile hat.
      await conn.query("INSERT INTO `preferences` (user_id) VALUES (?)", [newId]);
      const user: User = {
        id: newId,
        sso_id: ssoLogin,
        nickname: "User",
        is_tutor: 0,
      };
      return user;
    }
  } catch (err) {
    console.log("ERROR inserting user into database: " + err);
  } finally {
    if (conn) conn.release();
  }
  return null;
}
// Nutzer über die interne id laden (Session-Cookie-Pfad). Legt nichts an:
// wer eine gültige Session hat, existiert bereits.
export async function getUserById(id: number): Promise<User | null> {
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query("SELECT id, sso_id, nickname, is_tutor FROM `user` WHERE id = ?", [id]);
    return rows[0] ? rows[0] : null;
  } catch (err) {
    console.log("ERROR: ", err);
    return null;
  } finally {
    if (conn) conn.release();
  }
}

async function getUser(ssoLogin: string) {
  let user = await getUserBySSO(ssoLogin);
  if (!user) {
    user = await createUser(ssoLogin);
  }

  return user;
}

export default getUser;
