// JWT session token als HttpOnly cookie
// benutzt von auth api um cookie zu vergeben/löschen
// von middleware überprüft bei jedem request

import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "paola_session";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 Tage

const secret = new TextEncoder().encode(process.env.SESSION_SECRET || "dev-insecure-secret-change-me");

export interface SessionPayload {
  userId: number;
}

export async function createSessionToken(userId: number): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secret);
}

// Liest die userId aus dem Session-Cookie eines API-Requests (Next stellt
// req.cookies bereits geparst bereit). Gibt null zurück, wenn kein gültiges
// Session-Cookie vorhanden ist.
export async function getSessionUserId(req: { cookies?: Partial<Record<string, string>> }): Promise<number | null> {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  const payload = await verifySessionToken(token);
  return payload ? payload.userId : null;
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.userId === "number") {
      return { userId: payload.userId };
    }
    return null;
  } catch {
    return null;
  }
}

function cookieFlags(): string {
  const secure = process.env.NODE_ENV === "production" ? " Secure;" : "";
  return `HttpOnly; Path=/; SameSite=Lax;${secure}`;
}

export function buildSessionCookie(token: string): string {
  return `${SESSION_COOKIE}=${token}; ${cookieFlags()} Max-Age=${MAX_AGE_SECONDS}`;
}

export function buildClearCookie(): string {
  return `${SESSION_COOKIE}=; ${cookieFlags()} Max-Age=0`;
}
