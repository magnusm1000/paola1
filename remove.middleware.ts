import { NextRequest, NextResponse } from "next/server";
import { User } from "./types/db";

export async function middleware(req: NextRequest) {
  // Preflight-OPTIONS
  if (req.method === "OPTIONS") {
    const res = NextResponse.json(null, { status: 200 });
    res.headers.set("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");
    res.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, eppn");
    return res;
  }

  // Standard-CORS-Header
  const response = NextResponse.next();
  response.headers.set("Access-Control-Allow-Origin", "https://studie.tel.ifi.lmu.de");

  // Wenn User schon authentifiziert → nicht redirecten
  const cookieUser = req.cookies.get("user");
  if (cookieUser) {
    // console.log("Benutzer-Cookie gefunden, kein Redirect nötig.");
    return response;
  }

  const ssoLogin = req.headers.get("eppn");
  if (!ssoLogin) {
    console.log("Kein eppn-Header, leite einmalig zum SSO weiter.");
    return NextResponse.redirect(
      new URL("https://lmuidp.lrz.de/idp/profile/SAML2/Redirect/SSO?execution=e2s1", req.url)
    );
  }
  console.log("SSO-Login gefunden in Header:", ssoLogin);
  // Userdaten abrufen
  const fetchResponse = await fetch(`${req.nextUrl.origin}/paola/api/user/getbySSO`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ssoLogin }),
  });

  if (!fetchResponse.ok) {
    console.log("User nicht gefunden oder Fehler bei API.");
    return NextResponse.redirect(
      new URL("https://lmuidp.lrz.de/idp/profile/SAML2/Redirect/SSO?execution=e2s1", req.url)
    );
  }

  const user: User = await fetchResponse.json();

  const newHeaders = new Headers(req.headers);
  newHeaders.set("user", JSON.stringify(user));

  const res = NextResponse.next({ request: { headers: newHeaders } });
  // Jetzt speichern wir den User lokal → kein erneuter Redirect
  res.cookies.set("user", JSON.stringify(user), { httpOnly: false });
  return res;
}

export const config = {
  matcher: "/((?!api|paola/api|_next/static|paola/favicon.ico|favicon.ico|login|output.css).*)",
};
