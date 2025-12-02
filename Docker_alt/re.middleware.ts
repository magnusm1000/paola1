import { NextRequest, NextResponse } from "next/server";
import { User } from "../types/db";

// ******************************************************
// ** NEUE FUNKTION: Preflight OPTIONS Request Handler **
// ******************************************************
function handlePreflight(req: NextRequest) {
    const response = NextResponse.json(null, { status: 200 });
    
    // Setzen der CORS-Header in der Response (für Preflight)
    response.headers.set('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); // Erweitere um POST
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, eppn'); // Füge 'eppn' hinzu, da es verwendet wird
    response.headers.set('Access-Control-Max-Age', '86400'); // Cache Preflight-Ergebnis für 24 Stunden

    return response;
}

// ********************************************
// ** Middleware-Hauptfunktion **
// ********************************************
export async function middleware(req: NextRequest) {

    // 1. CORS Preflight OPTIONS-Request behandeln
    if (req.method === 'OPTIONS') {
        return handlePreflight(req);
    }
    
    // 2. Erstelle eine Response mit CORS-Headern (für alle anderen Requests)
    // Wir erstellen zuerst die Response, um die CORS-Header zu setzen, bevor wir sie verwenden oder weiterleiten.
    const response = NextResponse.next();
    
    // Setze die CORS-Header in der finalen Response (für GET/POST/etc.)
    response.headers.set('Access-Control-Allow-Origin', 'https://studie.tel.ifi.lmu.de');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, eppn');
    
    // Setze zusätzliche Sicherheitsheader (optional, aber empfohlen)
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');


    // 3. Bestehende Authentifizierungs-Logik
    const ssoLogin = req.headers.get('eppn')
    console.log("User ("+ssoLogin+") requested "+req.url)
    console.log(new Headers(req.headers))
    // Dev Environment Logic
    if(req.url.includes('localhost')){
        const user: User = {
            id: 1,
            sso_id: 'armin5e',
            nickname: 'User',
            preferences: JSON.stringify({ gamification: "true", gate: "true", data_sharing: "true" }),
            is_tutor: 1
        }
        // *Wichtig:* Für die Weitergabe an die Route muss der Header in einer Kopie der Request Headers gesetzt werden.
        const newHeaders = new Headers(req.headers)
        newHeaders.set('user', JSON.stringify(user))

        console.log("JSon User aus middleware:", user.id,JSON.stringify(user))
        
        // Gebe die Response mit den neuen Headern an die Route weiter
        //return NextResponse.next({ request: { headers: newHeaders } })
        return NextResponse.next({ request: { headers: newHeaders } })
    }

    // SSO-API-Aufruf-Logik
   // const apiURL = process.env.NEXT_PUBLIC_ROOT_URL + `${req.nextUrl.origin}/paola/api/user/getbySSO`
   // console.log("API-URL:", apiURL)

    try {// +
        //const fetchURL = process.env.NEXT_PUBLIC_ROOT_URL + '/paola/api/user/getbySSO';
        // console.log("fetch URL erreicht!", apiURL) 
        
        const fetchResponse = await fetch(`${req.nextUrl.origin}/paola/api/user/getbySSO`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ssoLogin })
        });
        // Antwort als JSON 
        console.log("Fetch Status Middleware:", fetchResponse.status);
        const user = await fetchResponse.json(); 

        console.log("User aus FETCH json:",  user.id)
        
        if (!user || user.error) {
            // Umleitung bei Fehler oder fehlendem User
            return NextResponse.redirect(new URL('https://lmuidp.lrz.de/idp/profile/SAML2/Redirect/SSO?execution=e2s1', req.url))
        }
        
        // *Wichtig:* Setze den Header für die Weitergabe an die Route
        const newHeaders = new Headers(req.headers)
        newHeaders.set('user', JSON.stringify(user));
        // console.log("New Header:", newHeaders)
        for (const [key, value] of newHeaders.entries()) {
             console.log(key, value);
            }
        // Gebe die Response mit den neuen Headern an die Route weiter
        const res = NextResponse.next({ request: { headers: newHeaders } })
  // User in Cookie schreiben
  res.cookies.set('user', JSON.stringify(user), { httpOnly: false })
  return res
       // return NextResponse.next({ request: { headers: newHeaders } })

    }catch (err){
        console.log('Error fetching user: ', err)
        // Im Fehlerfall trotzdem mit den CORS-Headern fortfahren
        return response; 
    }
}

export const config = {
    // Schließt API-Routen, statische Assets, Favicon und Login von der Middleware aus
    matcher: '/((?!api|paola/api|_next/static|favicon.ico|login|output.css).*)'
}


/*import { NextRequest, NextResponse } from "next/server";
import { User } from "./types/db";

export async function middleware(req: NextRequest) {
    const ssoLogin = req.headers.get('eppn')
    console.log("User ("+ssoLogin+") requested "+req.url)
    if(req.url.includes('localhost')){ // Set Dummy User for Dev Environment
        const user: User = {
            id: 1,
            sso_id: 'armin5e',
            nickname: 'User',
            preferences: JSON.stringify({ gamification: "true", gate: "true", data_sharing: "true" }),
            is_tutor: 1
        }
        req.headers.set('user', JSON.stringify(user))
        console.log("JSon User aus middleware:", user.id,JSON.stringify(user))
        return NextResponse.next()
    }

    const apiURL = 'http://' + process.env.NEXT_PUBLIC_ROOT_URL + '/paola/api/user/getbySSO'
    console.log(apiURL)

        // const newHeaders = new Headers(req.headers)
        // console.log("New Header:", newHeaders)
       // newHeaders.set('user', JSON.stringify(user))

        // return NextResponse.next({ request: { headers: newHeaders } })

    try {
        const user = await fetch(process.env.NEXT_PUBLIC_ROOT_URL + '/paola/api/user/getbySSO', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ssoLogin })
        }).then((res) => res.json())
        console.log("User aus FETCH:", user, user.body)
        if (!user || user.error) {
            return NextResponse.redirect(new URL( 'https://lmuidp.lrz.de/idp/profile/SAML2/Redirect/SSO?execution=e2s1', req.url))
        }
        req.headers.set('user', JSON.stringify(user));
    }catch (err){
        console.log('Error fetching user: ', err)
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/((?!api|paola/api|_next/static|favicon.ico|login|output.css).*)'
}*/

/*
import { NextRequest, NextResponse } from "next/server";
import { User } from "./types/db";
import getUser from './pages/api/helpers/getUser';

// WARNUNG: Der Header 'user' kann in Next.js Middleware nur über req.headers.set gesetzt werden, 
// wenn NextResponse.next() mit einer neuen Request-Instanz zurückgegeben wird.

export async function middleware(req: NextRequest) {
    const ssoLogin = req.headers.get('eppn') //get('REMOTE_USER')
    const isApiRoute = req.nextUrl.pathname.startsWith('/paola/api/');
    
   // console.log("EPPN Header:", ssoLogin)
    console.log("ROOT URL:", process.env.NEXT_PUBLIC_ROOT_URL)
    console.log(`User (${ssoLogin}) requested ${req.url}`)

    // 1. DEV ENVIRONMENT LOGIC
    if (req.url.includes('localhost')) {
        const user: User = {
            id: 1,
            sso_id: 'armin5e',
            nickname: 'LMU-Student',
            preferences: JSON.stringify({ gamification: "true", gate: "true", data_sharing: "true" }),
            is_tutor: 1
        }
        console.log("Localhost detected - using dummy user:", user)
        const newHeaders = new Headers(req.headers)
        newHeaders.set('user', JSON.stringify(user))
        return NextResponse.next({ request: { headers: newHeaders } })
    }

    // Wenn der SSO-Header fehlt, wird hier die 401/Redirect Logik angewendet,
    // um den API-CORS-Fehler zu vermeiden.
    if (!ssoLogin) {
         if (isApiRoute) {
            return new NextResponse(
                JSON.stringify({ message: "Unauthorized: Missing SSO Header." }),
                { status: 401, headers: { 'Content-Type': 'application/json' } }
            );
        } else {
            return NextResponse.redirect(new URL('/paola/login', req.url));
        }
    }
    
    // 2. PRODUCTION/AUTH LOGIC
    // WICHTIG: Verwende eine INTERNE URL (http://localhost:3000 oder internen Container-Namen), 
    // um eine SSO-Schleife zu vermeiden.
    //const internalApiUrl = `http://localhost:3000/paola/api/user/getbySSO`; 

    let user;
    // process.env.NEXT_PUBLIC_ROOT_URL ='http://localhost:3000'
    try {
        console.log("Calling getbySSO with ssoLogin =", ssoLogin,process.env.NEXT_PUBLIC_ROOT_URL );
        const res = await fetch(process.env.NEXT_PUBLIC_ROOT_URL + '/paola/api/user/getbySSO', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ssoLogin }),  credentials: 'include',
        });
        
        console.log("Fetch Status:", res.status);
        const text = await res.text();
        console.log("Fetch Body:", text);
        // console.log("RES Ausgabe + SSOLOgin", res.ok, ssoLogin)
        // console.log('Headers:', Array.from(req.headers.entries()));
        if (!res.ok) {
            // Wenn der interne API-Aufruf fehlschlägt (z.B. 404, 500), behandle dies
            throw new Error(`User lookup API failed with status ${res.status}`);
        }
       
        user = await res.json();
        console.log("RES USER", user) 
      // console.log("USER in MIDDLEWARE:", user)

        if (!user || user.error) {
            if (isApiRoute) {
                return new NextResponse(
                    JSON.stringify({ message: "Unauthorized: User not found/registered." }),
                    { status: 401, headers: { 'Content-Type': 'application/json' } }
                );
            } else {
                // Bei Seitenanfragen (user nicht gefunden) Redirect zur Login/Registrierung
                   console.log('Fehler in user.error', user, user.error);
                return NextResponse.redirect(new URL('/paola/login', req.url))
            }
        }

        // Erfolg: Header setzen und weiterleiten
        const newHeaders = new Headers(req.headers)
        console.log("New Header:", newHeaders)
        newHeaders.set('user', JSON.stringify(user))
        return NextResponse.next({ request: { headers: newHeaders } })

    } catch (err) {
        console.log('Error fetching user: ', err)
        
        // **Zusätzliche Logik zur Prüfung, ob die Route eine API-Route ist, 
        // auch wenn sie nicht mit /paola/api/ beginnt (falls /api/ verwendet wird)**
        const isApiRouteCheck = req.nextUrl.pathname.startsWith('/paola/api/') || req.nextUrl.pathname.startsWith('/api/');
        console.log("Fehler führt zu redirect - und folgender Seite", req.nextUrl.pathname)
        if (isApiRouteCheck) {
            // Bei API-Anfragen (unabhängig vom Fehler): Sende 401, nicht Redirect
            // Wir verwenden 401, um den CORS-Fehler zu vermeiden und das Frontend zu zwingen,
            // den Fehler zu behandeln.
            return new NextResponse(
                JSON.stringify({ message: "Unauthorized: Middleware failed to establish session." }),
                { status: 401, headers: { 'Content-Type': 'application/json' } }
            );
        } else {
            // Bei Seitenanfragen (unabhängig vom Fehler): Redirect zur Login-Seite
            return NextResponse.redirect(new URL( '/paola', req.url))
        }
    }

 //   return NextResponse.next();
}

export const config = {
    // Der Matcher wurde BEWUSST NICHT angefasst, da er die API-Routen korrekt ausschließt, 
    // aber die Middleware selbst benötigt die Logik zur Unterscheidung.
    matcher: '/((?!api|_next/static|paola/api|favicon.ico|login|output.css).*)'
}*/

/*
import { NextRequest, NextResponse } from "next/server";
import { User } from "./types/db";

export async function middleware(req: NextRequest) {
    const ssoLogin = req.headers.get('eppn') //get('REMOTE_USER')
    console.log("EPPN Header:", ssoLogin)
    console.log("ROOT URL:", process.env.NEXT_PUBLIC_ROOT_URL)
    console.log(`User (${ssoLogin}) requested ${req.url}`)

    if (req.url.includes('localhost')) { // Dev Environment
        const user: User = {
            id: 1,
            sso_id: 'armin_dummy',
            nickname: 'lmu',
            preferences: JSON.stringify({ gamification: "true", gate: "true", data_sharing: "true" }),
            is_tutor: 1
        }
        console.log("Localhost detected - using dummy user:", user)
        const newHeaders = new Headers(req.headers)
        newHeaders.set('user', JSON.stringify(user))
        return NextResponse.next({ request: { headers: newHeaders } })
    }

    try {
        const apiURL = `https://${process.env.NEXT_PUBLIC_ROOT_URL}/paola/api/user/getbySSO`
        const user = await fetch(apiURL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ssoLogin })
        }).then(res => res.json())

        console.log("USER in MIDDLEWARE:", user)
        if (!user || user.error) {
            return NextResponse.redirect(new URL('/login', req.url))
        }

        const newHeaders = new Headers(req.headers)
        newHeaders.set('user', JSON.stringify(user))
        return NextResponse.next({ request: { headers: newHeaders } })

    } catch (err) {
        console.log('Error fetching user: ', err)
        return NextResponse.redirect(new URL('/login', req.url))
    }
}

export const config = {
    matcher: '/((?!api|_next/static|favicon.ico|login|output.css).*)'
}

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Erlaube CORS nur für API-Routen
  if (request.nextUrl.pathname.startsWith('/paola/api')) {
    // Wenn es sich um eine OPTIONS-Anfrage handelt (Preflight)
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    // Für alle anderen Anfragen ebenfalls Header anhängen
    const response = NextResponse.next();
    corsHeaders.forEach((value, key) => {
      response.headers.set(key, value);
    });
    return response;
  }

  // Für alle anderen Routen Standardverhalten
  return NextResponse.next();
}

// CORS-Header definieren
const corsHeaders = new Headers({
  'Access-Control-Allow-Origin': '*', // oder spezifisch: 'https://studie.tel.ifi.lmu.de'
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
});

export const config = {
  matcher: ['/paola/api/:path*'], // Nur auf deine API anwenden
};
*/