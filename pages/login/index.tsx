"use client";

import React, { useState } from "react";
import { useRouter } from "next/router";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useTranslation } from "../../hooks/useTranslation";

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const redirectAfterAuth = () => {
    const target = router.query.redirect;
    router.push(typeof target === "string" && target.startsWith("/") ? target : "/");
  };
  const [code, setCode] = useState("");
  const [codeValid, setCodeValid] = useState(false);
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [activationMsg, setActivationMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [activationBusy, setActivationBusy] = useState(false);

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginMsg, setLoginMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const submitCode = async () => {
    setActivationMsg(null);
    if (!code) return;
    setActivationBusy(true);
    try {
      const res = await fetch("/paola/api/auth/validate_code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (data.valid) {
        setCodeValid(true);
        setActivationMsg({ kind: "ok", text: t.loginCodeValid });
      } else {
        setActivationMsg({ kind: "err", text: data.message || t.loginCodeInvalid });
      }
    } catch {
      setActivationMsg({ kind: "err", text: t.loginCheckError });
    } finally {
      setActivationBusy(false);
    }
  };

  const submitRegister = async () => {
    setActivationMsg(null);
    setActivationBusy(true);
    try {
      // ohne Code landet der Nutzer im Demo-Kurs.
      const res = await fetch("/paola/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code || undefined, username: regUsername, password: regPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setActivationMsg({ kind: "ok", text: data.demo ? t.loginDemoCreated : t.loginAccountCreated });
        setCode("");
        setRegUsername("");
        setRegPassword("");
        setCodeValid(false);
        redirectAfterAuth();
      } else {
        setActivationMsg({ kind: "err", text: data.error || t.loginRegisterFailed });
      }
    } catch {
      setActivationMsg({ kind: "err", text: t.loginRegisterError });
    } finally {
      setActivationBusy(false);
    }
  };

  const submitSSOLogin = async () => {
    // TODO: SSO-Flow anbinden (sso_id aus IdP-Header lesen und gegen user.sso_id matchen).
    setLoginMsg({ kind: "err", text: t.loginSSOError });
  };

  const submitLogin = async () => {
    setLoginMsg(null);
    if (!loginUsername || !loginPassword) return;
    setLoginBusy(true);
    try {
      const res = await fetch("/paola/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setLoginMsg({ kind: "ok", text: t.loginSuccess });
        redirectAfterAuth();
      } else {
        setLoginMsg({ kind: "err", text: data.error || t.loginFailed });
      }
    } catch {
      setLoginMsg({ kind: "err", text: t.loginError });
    } finally {
      setLoginBusy(false);
    }
  };

  return (
    <div className="container">
      <div
        className="bg-white border border-gray-200"
        style={{
          width: "100%",
          maxWidth: "420px",
          borderRadius: "10px",
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}
      >
        <section style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600, margin: 0 }}>{t.loginActivateTitle}</h2>
          <p className="text-gray-500" style={{ fontSize: "0.85rem", margin: 0 }}>
            {t.loginActivateDesc}
          </p>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Input
              placeholder={t.loginActivationCodeOptional}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.trim());
                if (codeValid) setCodeValid(false);
              }}
              disabled={activationBusy}
              style={{ flex: 1 }}
            />
            <Button variant="outline" onClick={submitCode} disabled={activationBusy || !code}>
              {activationBusy ? t.loginChecking : t.loginCheckCode}
            </Button>
          </div>
          <Input
            placeholder={t.loginUsername}
            value={regUsername}
            onChange={(e) => setRegUsername(e.target.value)}
            disabled={activationBusy}
          />
          <Input
            type="password"
            placeholder={t.loginPasswordMin}
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            disabled={activationBusy}
          />
          <Button onClick={submitRegister} disabled={activationBusy || !regUsername || !regPassword}>
            {activationBusy ? t.loginSaving : code ? t.loginCreateAccount : t.loginCreateAccountDemo}
          </Button>
          {activationMsg && (
            <p style={{ fontSize: "0.85rem", margin: 0, color: activationMsg.kind === "ok" ? "#15803d" : "#b91c1c" }}>
              {activationMsg.text}
            </p>
          )}
        </section>

        <hr
          className="border-gray-200"
          style={{ border: 0, borderTopWidth: "1px", borderTopStyle: "solid", margin: 0 }}
        />

        <section style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600, margin: 0 }}>{t.loginTitle}</h2>
          <Input
            placeholder={t.loginUsername}
            value={loginUsername}
            onChange={(e) => setLoginUsername(e.target.value)}
            disabled={loginBusy}
          />
          <Input
            type="password"
            placeholder={t.loginPassword}
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            disabled={loginBusy}
          />
          <Button onClick={submitLogin} disabled={loginBusy || !loginUsername || !loginPassword}>
            {loginBusy ? t.loginChecking : t.loginTitle}
          </Button>
          <Button variant="outline" onClick={submitSSOLogin} disabled={loginBusy}>
            {t.loginWithSSO}
          </Button>
          {loginMsg && (
            <p style={{ fontSize: "0.85rem", margin: 0, color: loginMsg.kind === "ok" ? "#15803d" : "#b91c1c" }}>
              {loginMsg.text}
            </p>
          )}
        </section>

        <hr
          className="border-gray-200"
          style={{ border: 0, borderTopWidth: "1px", borderTopStyle: "solid", margin: 0 }}
        />

        <section style={{ display: "flex", justifyContent: "center" }}>
          <Button asChild variant="outline">
            <a href="mailto:">{t.contact}</a>
          </Button>
        </section>
      </div>
    </div>
  );
}
