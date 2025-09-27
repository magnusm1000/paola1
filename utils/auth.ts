// utils/auth.ts
import { IncomingMessage } from 'http';
import getUser from '../pages/api/helpers/getUser';
import { User } from '../types/db';
export async function getAuthenticatedUser(req: IncomingMessage): Promise<User | null> {
  let user: User | null = null;
  try {
    const remoteUser = req.headers['remote-user'];
    if (remoteUser && typeof remoteUser === 'string') {
      user = await getUser(remoteUser);
    } else {
      // Fallback for local development
      user = await getUser("armin@lmu.de");
    }
  } catch (error) {
    console.error("Authentication error in getAuthenticatedUser:", error);
    // Je nach Fehlerbehandlung kannst du hier auch einen Fehler werfen
  }
  return user;
}
