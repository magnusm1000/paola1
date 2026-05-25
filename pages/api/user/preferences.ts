import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../../utils/db";
import { getAuthenticatedUser } from "../../../utils/auth";
import { Preferences } from "../../../types/db";

const DEFAULTS: Omit<Preferences, "user_id"> = {
  gate_connected: 1,
  data_sharing: 1,
  gamification: 1,
  dark_mode: 0,
  language: 0,
  auto_bookmark: 1,
};

const toFlag = (value: unknown): number =>
  value === true || value === 1 || value === "1" || value === "true" ? 1 : 0;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "POST" && req.method !== "PUT") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const user = await getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const pool = getPool();
  let conn;
  try {
    conn = await pool.getConnection();

    if (req.method === "GET") {
      const rows: Preferences[] = await conn.query(
        "SELECT * FROM `preferences` WHERE user_id = ?",
        [user.id],
      );
      if (rows[0]) {
        return res.status(200).json({ preferences: rows[0] });
      }
      await conn.query("INSERT INTO `preferences` (user_id) VALUES (?)", [user.id]);
      return res.status(200).json({ preferences: { user_id: user.id, ...DEFAULTS } });
    }

    const body = req.body ?? {};
    const preferences: Preferences = {
      user_id: user.id,
      gate_connected: toFlag(body.gate_connected),
      data_sharing: toFlag(body.data_sharing),
      gamification: toFlag(body.gamification),
      dark_mode: toFlag(body.dark_mode),
      language: toFlag(body.language),
      auto_bookmark: toFlag(body.auto_bookmark),
    };

    await conn.query(
      `INSERT INTO \`preferences\` (user_id, gate_connected, data_sharing, gamification, dark_mode, language, auto_bookmark)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         gate_connected = VALUES(gate_connected),
         data_sharing   = VALUES(data_sharing),
         gamification   = VALUES(gamification),
         dark_mode      = VALUES(dark_mode),
         language       = VALUES(language),
         auto_bookmark  = VALUES(auto_bookmark)`,
      [
        preferences.user_id,
        preferences.gate_connected,
        preferences.data_sharing,
        preferences.gamification,
        preferences.dark_mode,
        preferences.language,
        preferences.auto_bookmark,
      ],
    );

    return res.status(200).json({ success: true, preferences: preferences });
  } catch (error) {
    console.error("preferences api error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (conn) conn.release();
  }
}
