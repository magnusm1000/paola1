// utils/auth.ts

import { IncomingMessage } from 'http';
import getUser from '../pages/api/helpers/getUser';
import { User } from '../types/db';
export async function getAuthenticatedUser(req: IncomingMessage): Promise<User | null> {
  let user: User | null = null;
    try {
    const remoteUser = req.headers['eppn'];

    if (remoteUser && typeof remoteUser === 'string') {
      user = await getUser(remoteUser);
      console.log(`AUTH User (${JSON.stringify(user?.sso_id)}) requested ${req.url}`)
    } else {
      // Fallback for local development
      user = await getUser("armin5e");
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

