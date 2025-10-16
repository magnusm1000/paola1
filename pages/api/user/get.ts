// pages/api/user/get.ts

import { NextApiRequest, NextApiResponse } from "next";
import getUser from "../helpers/getUser";
import { User } from "../../../types/db";
import { getAuthenticatedUser } from "../../../utils/auth";  // Adjust the path as necessary    

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    let user: User | null = null;
    try {
      
          const user = await getAuthenticatedUser(req);
     //    console.log("USER in get:", user)

        // Return a successful response here for both cases
        return res.status(200).json({ user: user });

    } catch (error) {
        // Only return 500 for a server-side error
        console.error('API Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}