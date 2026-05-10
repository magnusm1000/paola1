import { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { User } from "../../../types/db";

export default async function updateUser(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const userToUpdate: User = req.body;
    const pool = getPool();

    // Sicherstellen, dass die nötigen Felder vorhanden sind
    if (!userToUpdate.id) {
        return res.status(400).json({ message: "Missing user ID" });
    }

    try {
        const { nickname, preferences, dark_mode, language, auto_bookmark } = userToUpdate;

        // Preferences müssen JSON-String sein
        const preferencesJson =
            typeof preferences === "string"
                ? preferences
                : JSON.stringify(preferences || {});

        const darkModeFlag = dark_mode ? 1 : 0;
        const languageFlag = language ? 1 : 0;
        const autoBookmarkFlag = auto_bookmark ? 1 : 0;

        const sql = `
            UPDATE user
            SET nickname = ?, preferences = ?, dark_mode = ?, language = ?, auto_bookmark = ?
            WHERE id = ?
        `;

        await pool.query(sql, [nickname, preferencesJson, darkModeFlag, languageFlag, autoBookmarkFlag, userToUpdate.id]);

        // Rückgabe
        res.status(200).json({
            success: true,
            user: {
                ...userToUpdate,
                preferences: preferencesJson,
                dark_mode: darkModeFlag,
                language: languageFlag,
                auto_bookmark: autoBookmarkFlag
            }
        });

        console.log("User updated:", userToUpdate);

    } catch (error) {
        console.error("Error updating user:", error);

        res.status(500).json({
            message: "Internal Server Error",
            error: (error as Error).message,
        });
    }
}
