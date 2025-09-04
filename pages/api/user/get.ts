import { NextApiRequest, NextApiResponse } from "next";
import getUser from "../helpers/getUser";
import { User } from "../../../types/db";

export default async function getLogsByOwner(req: NextApiRequest, res: NextApiResponse) {

    let user: User | null = null
    if (req.headers['remote-user'] && typeof req.headers['remote-user'] === "string") {
        user = await getUser(req.headers['remote-user'])
        return res.status(200).json({ user: user})
    }

    return res.status(500).json({user: user})

}