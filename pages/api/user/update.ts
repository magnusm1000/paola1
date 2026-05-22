import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { User } from "../../../types/db";

export default async function updateUser(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const userToUpdate: Partial<User> = req.body;
    const pool = getPool();

    if (!userToUpdate.id) {
        return res.status(400).json({ message: "Missing user ID" });
    }

    try {
        const { nickname } = userToUpdate;

        await pool.query(
            "UPDATE `user` SET nickname = ? WHERE id = ?",
            [nickname, userToUpdate.id],
        );

        res.status(200).json({
            success: true,
            user: { ...userToUpdate, nickname },
        });
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: (error as Error).message,
        });
    }
}
