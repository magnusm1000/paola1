import { NextRequest, NextResponse } from "next/server";
import { User } from "./types/db";

// process.env.NEXT_PUBLIC_ROOT_URL = ""; // Hinweise AE: WORKAROUND - um Frontend im Dev-modus nutzen zu können
export async function middleware(req: NextRequest) {
    const ssoLogin = req.headers.get('eppn') //get('REMOTE_USER')
 console.log("EPPN Header", req.headers.get('eppn'))
 console.log("ROOT URL:",process.env.NEXT_PUBLIC_ROOT_URL )

    console.log("User ("+ssoLogin+") requested "+req.url)
    if(req.url.includes('localhost')){ // Set Dummy User for Dev Environment
        const user: User = {
            id: 1,
            sso_id: 'armin_dummy',//'dummy',
            nickname: 'lmu',// 'sim',
           preferences: JSON.stringify({"gamification": "true","gate": "true","data_sharing": "true"}),
            is_tutor: 1
        }
        console.log("Localhost detected - using dummy user:", user)
        req.headers.set('user', JSON.stringify(user))
        return NextResponse.next()
    }
    const apiURL = 'http://' + process.env.NEXT_PUBLIC_ROOT_URL + '/paola/api/user/getbySSO'
   
    console.log('API URL: ' + apiURL)
    try {
        const user = await fetch(process.env.NEXT_PUBLIC_ROOT_URL + '/paola/api/user/getbySSO', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ssoLogin })
        }).then((res) => res.json())

        if (!user || user.error) {
            return NextResponse.redirect(new URL(process.env.NEXT_PUBLIC_ROOT_URL + '/login', req.url))
        }
        req.headers.set('user', JSON.stringify(user));
    }catch (err){
        console.log('Error fetching user: ', err)
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/((?!api|_next/static|favicon.ico|login|output.css).*)'
}

