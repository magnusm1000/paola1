
import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { User } from "../../../types/db";

export default async function updateUser(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const userToUpdate: User = req.body;
    const pool = getPool();

    try {
        await pool.query(
            'UPDATE users SET nickname = ?, preferences = ? WHERE id = ?',
            [userToUpdate.nickname, userToUpdate.preferences, userToUpdate.id]
        );
        res.status(200).json({ user: userToUpdate });
        console.log("User updated: ", userToUpdate);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error', error: (error as Error).message });
    }
}
