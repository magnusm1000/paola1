import type { NextApiRequest, NextApiResponse } from 'next';
import { User } from '../../../types/db';
import { getPool } from '../../../utils/db';

const pool = getPool()

async function getUserBySSO(ssoLogin: string): Promise<User | null> {
    let user: User | null = null
    let conn
    try {
        conn = await pool.getConnection()
        const rows = await conn.query(
            "SELECT id, sso_id, nickname, is_tutor FROM `user` WHERE sso_id = ?",
            [ssoLogin],
        )
        user = rows[0] ? rows[0] : null
    } catch (err) {
        console.error('ERROR during getUserBySSO:', err)
        throw new Error("DB read error");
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
            "INSERT INTO `user` (sso_id) VALUES (?)",
            [ssoLogin],
        )

        if (db_response.affectedRows === 1) {
            const newId = Number(db_response.insertId)
            await conn.query(
                "INSERT INTO `preferences` (user_id) VALUES (?)",
                [newId],
            )
            const user: User = {
                id: newId,
                sso_id: ssoLogin,
                nickname: "User",
                is_tutor: 0,
            }
            return user
        }

    } catch (err) {
        console.error('ERROR inserting user into database: ' + err)
        throw new Error("DB insert error");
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

        try {
            let user = await getUserBySSO(ssoLogin);

            if (!user) {
                user = await createUser(ssoLogin);
            }

            if (!user) {
                return res.status(500).json({ error: 'User creation failed unexpectedly.' });
            }

            return res.status(200).json(user);

        } catch (dbError) {
            console.error('Unhandled DB Error in user handler:', dbError);
            return res.status(500).json({ error: 'Internal database error during authentication.' });
        }

    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}
