// utils/auth.ts

import { IncomingMessage } from "http";
import getUser, { getUserById } from "../pages/api/helpers/getUser";
import { User } from "../types/db";
import { SESSION_COOKIE, verifySessionToken } from "./session";

// Session-Cookie aus dem Request lesen. In API-Routen stellt Next req.cookies
// bereit, bei einem rohen IncomingMessage muss der Header selbst geparst werden.
function readSessionCookie(req: IncomingMessage): string | undefined {
  const parsed = (req as any).cookies as Record<string, string> | undefined;
  if (parsed && typeof parsed[SESSION_COOKIE] === "string") return parsed[SESSION_COOKIE];

  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === SESSION_COOKIE) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return undefined;
}

// Identität des Requests bestimmen. Reihenfolge wie in utils/session.ts bzw.
// utils/courseAccess.ts:
//   1. Session-Cookie (der Login-Weg dieser App)
//   2. eppn-Header des vorgelagerten SSO-Proxys
// Es gibt bewusst KEINEN stillen Fallback auf einen festen Nutzer mehr: der
// hat bei Cookie-Login jedem eingeloggten Nutzer dieselbe Identität gegeben,
// sodass man die Lerndaten einer fremden Person gesehen hat. Für lokales
// Arbeiten ohne Login kann DEV_FALLBACK_SSO_ID gesetzt werden.
export async function getAuthenticatedUser(req: IncomingMessage): Promise<User | null> {
  let user: User | null = null;
  try {
    const token = readSessionCookie(req);
    if (token) {
      const payload = await verifySessionToken(token);
      if (payload) {
        user = await getUserById(payload.userId);
        if (user) return user;
      }
    }

    const remoteUser = req.headers["eppn"];
    if (remoteUser && typeof remoteUser === "string") {
      user = await getUser(remoteUser);
      console.log(`AUTH User (${JSON.stringify(user?.sso_id)}) requested ${req.url}`);
      return user;
    }

    const devFallback = process.env.DEV_FALLBACK_SSO_ID;
    if (devFallback && process.env.NODE_ENV !== "production") {
      user = await getUser(devFallback);
    }
  } catch (error) {
    console.error("Authentication error in getAuthenticatedUser/ Error parsing user header set by middleware:", error);
    // Je nach Fehlerbehandlung kannst du hier auch einen Fehler werfen
  }
  return user;
}
/*
// Anpassung möglich, doch mit vorsicht machen!
import { IncomingMessage } from 'http';
import { User } from '../types/db';

// Hinweis: getUser und RemoteUser-Logik kann fast vollständig entfernt werden, 
// da die Middleware die Hauptauthentifizierung durchführt.

export async function getAuthenticatedUser(req: IncomingMessage): Promise<User | null> {
    const userHeader = req.headers['eppn'];

    if (userHeader && typeof userHeader === 'string') {
        try {
            // Der von der Middleware gesetzte Header enthält das JSON des Benutzerobjekts
            const user = JSON.parse(userHeader);
            
            // Führe eine rudimentäre Prüfung durch, ob das geparste Objekt einem User-Typ ähnelt
            if (user && user.id && user.sso_id) {
                return user as User;
            }
        } catch (error) {
            console.error("Error parsing user header set by middleware:", error);
            // Fallthrough: Wenn das Parsen fehlschlägt, wird null zurückgegeben.
        }
    }
    
    // **Fallback-Logik (Optional, aber empfohlen für Konsistenz in API-Routen)**
    // Wenn der Header aus irgendeinem Grund fehlt (z.B. die Middleware wurde umgangen oder 
    // die Route ist von 'middleware.ts' ausgeschlossen), sollte hier kein weiterer
    // DB-Lookup erfolgen, da die Authentifizierung als fehlgeschlagen betrachtet werden muss.
    
    // console.log("User header missing or invalid. Returning null.");
    return null;
}
*/
