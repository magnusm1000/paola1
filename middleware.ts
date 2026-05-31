import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from './utils/session';

// pfade, die ohne Login erreichbar sein müssen
const PUBLIC_PATHS = ['/login'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Login-Seite und Auth-APIs immer durchlassen.
  if (
    pathname.startsWith('/api/auth') ||
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  ) {
    return NextResponse.next();
  }

  // 1) Vorgelagerter SSO-Proxy hat den Request bereits authentifiziert.
  if (req.headers.get('eppn')) {
    return NextResponse.next();
  }

  // 2) Gültige App-Session (signiertes Cookie).
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token && (await verifySessionToken(token))) {
    return NextResponse.next();
  }

  // Nicht authentifiziert: API : 401, paegs : redirect auf /login.
  if (pathname.startsWith('/api')) {
    return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });
  }

  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.searchParams.set('redirect', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // Auf allem ausführen außer Next-Internals und statischen Dateien.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|css|js|woff2?|ttf|map)$).*)',
  ],
};
