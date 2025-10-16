import type { NextApiRequest, NextApiResponse } from 'next';
import { User } from '../../../types/db';
import { getPool } from '../../../utils/db';

const pool = getPool()

async function getUserBySSO(ssoLogin: string): Promise<User | null> {
    let user: User | null = null
    let conn
    try {
        conn = await pool.getConnection()
        console.log("ssoLogin:", ssoLogin)
        const rows = await conn.query("SELECT * FROM user WHERE sso_id = ?", [ssoLogin])
        user = rows[0] ? rows[0] : null
        console.log("USER gefunden - in getbySSO", user)
    } catch (err) {
        console.log('ERROR: ', err)
    } finally {
        if (conn) conn.release()
    }

    return user
}

async function createUser(ssoLogin: string): Promise<User | null> {
    let conn
    try {
        conn = await pool.getConnection()
        const db_response = await conn.query(
            "INSERT INTO user (sso_id) VALUES (?) ",
            [ssoLogin]
        )

        if (db_response.affectedRows === 1) {
            const user: User = {
                id: Number(db_response.insertId),
                sso_id: ssoLogin,
                nickname: "User",
                preferences: "'gamification': 'true', 'gate': 'true', 'data_sharing': 'true'",//{"gamification": "true","gate": "true","data_sharing": "true"},
                is_tutor: 0
            }
            return user
        }

    } catch (err) {
        console.log('ERROR inserting user into database: ' + err)
    } finally {
        if (conn) conn.release()
    }
    return null
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'POST') {
        const { ssoLogin } = req.body;

        if (!ssoLogin) {
            return res.status(400).json({ error: 'SSO login is required.' });
        }

        let user = await getUserBySSO(ssoLogin);

        if (!user) {
            user = await createUser(ssoLogin);
        }

        return res.status(200).json(user);
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}
