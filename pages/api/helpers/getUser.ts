import { NextApiRequest } from 'next'; 
import { User } from '../../../types/db';
import { getPool } from '../../../utils/db';

const pool = getPool()

async function getUserBySSO(ssoLogin: string): Promise<User | null>{
    // console.log("Getting user by SSO:", ssoLogin);
    let user: User|null = null
    let conn
    try{
        conn = await pool.getConnection()
        const rows = await conn.query("SELECT * FROM user WHERE sso_id = ?", [ssoLogin])
        user = rows[0] ? rows[0] : null
    //    console.log("Fetched user by SSO:", user?.nickname);
    }catch (err){
        console.log('ERROR: ', err)
    } finally {
        if (conn) conn.release()
    }

    return user
}

async function createUser(ssoLogin: string): Promise<User | null>{
    let conn
    const defaultPreferences = JSON.stringify({
        gamification: true,
        gate: true,
        data_sharing: true
    })
    try{
        conn = await pool.getConnection()
        const db_response = await conn.query(
            "INSERT INTO user (sso_id, preferences) VALUES (?, ?) ",
            [ssoLogin, defaultPreferences]
        )

        if (db_response.affectedRows === 1){
            const user: User = {
                id: Number(db_response.insertId),
                sso_id: ssoLogin,
                nickname: "User",
                preferences: "gamification;true,gate:true,data_sharing:true",
                is_tutor: 0
            }
            return user
        }

    } catch (err) {
        console.log('ERROR inserting user into database: '+err) 
    } finally {
        if (conn) conn.release()
    }
    return null
}
async function getUser(ssoLogin: string) {
/*async function getUser(req: NextApiRequest): Promise<User | null> {
    
    // Annahme: Die SSO-Information wird über einen Cookie übergeben
    const ssoLogin = req.cookies.sso_token; 
    
    if (!ssoLogin) {
        // console.log("ERROR: sso_token cookie missing");
        return null;
    }*/
    
    let user = await getUserBySSO(ssoLogin);
    console.log("getUser for SSO:", ssoLogin, "found user:", user?.nickname);
    if (!user) {
      user = await createUser(ssoLogin);
    }

    return user
}

export default getUser; 