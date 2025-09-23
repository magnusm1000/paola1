// pages/api/user/get.ts

import { NextApiRequest, NextApiResponse } from "next";
import getUser from "../helpers/getUser";
import { User } from "../../../types/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    let user: User | null = null;
    try {
        if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
            user = await getUser(req.headers['remote-user']);
        } else {
            // No remote-user header, so use a default user
            user = await getUser("armin@lmu.de");
            console.log("No remote-user header found. Using default user:", user?.nickname);
        }

        // Return a successful response here for both cases
        return res.status(200).json({ user: user });

    } catch (error) {
        // Only return 500 for a server-side error
        console.error('API Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}