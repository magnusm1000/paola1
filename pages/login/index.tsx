'use client';

import React, { useState } from 'react';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';

export default function LoginPage() {
  const [code, setCode] = useState('');
  const [codeValid, setCodeValid] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [activationMsg, setActivationMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [activationBusy, setActivationBusy] = useState(false);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginMsg, setLoginMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const submitCode = async () => {
    setActivationMsg(null);
    if (!code) return;
    setActivationBusy(true);
    try {
      const res = await fetch('/paola/api/auth/validate_code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (data.valid) {
        setCodeValid(true);
        setActivationMsg({ kind: 'ok', text: 'Code gültig. Bitte Zugangsdaten festlegen.' });
      } else {
        setActivationMsg({ kind: 'err', text: data.message || 'Ungültiger Code' });
      }
    } catch {
      setActivationMsg({ kind: 'err', text: 'Fehler beim Prüfen des Codes' });
    } finally {
      setActivationBusy(false);
    }
  };

  const submitRegister = async () => {
    setActivationMsg(null);
    setActivationBusy(true);
    try {
      const res = await fetch('/paola/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, username: regUsername, password: regPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setActivationMsg({ kind: 'ok', text: `Konto angelegt. Du kannst dich jetzt anmelden.` });
        setCode('');
        setRegUsername('');
        setRegPassword('');
        setCodeValid(false);
      } else {
        setActivationMsg({ kind: 'err', text: data.error || 'Registrierung fehlgeschlagen' });
      }
    } catch {
      setActivationMsg({ kind: 'err', text: 'Fehler bei der Registrierung' });
    } finally {
      setActivationBusy(false);
    }
  };

  const submitLogin = async () => {
    setLoginMsg(null);
    if (!loginUsername || !loginPassword) return;
    setLoginBusy(true);
    try {
      const res = await fetch('/paola/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setLoginMsg({ kind: 'ok', text: `Anmeldung erfolgreich` });
      } else {
        setLoginMsg({ kind: 'err', text: data.error || 'Anmeldung fehlgeschlagen' });
      }
    } catch {
      setLoginMsg({ kind: 'err', text: 'Fehler bei der Anmeldung' });
    } finally {
      setLoginBusy(false);
    }
  };

  return (
    <div className="container">
      <div
        className="bg-white border border-gray-200"
        style={{
          width: '100%',
          maxWidth: '420px',
          borderRadius: '10px',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        }}
      >
        <section style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>Konto aktivieren</h2>
          <p className="text-gray-500" style={{ fontSize: '0.85rem', margin: 0 }}>
            Aktivierungscode eingeben und Zugangsdaten festlegen.
          </p>
          <Input
            placeholder="Aktivierungscode"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.trim());
              if (codeValid) setCodeValid(false);
            }}
            disabled={activationBusy}
          />
          {!codeValid ? (
            <Button onClick={submitCode} disabled={activationBusy || !code}>
              {activationBusy ? 'Prüfe…' : 'Code prüfen'}
            </Button>
          ) : (
            <>
              <Input
                placeholder="Benutzername"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                disabled={activationBusy}
              />
              <Input
                type="password"
                placeholder="Passwort (min. 6 Zeichen)"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                disabled={activationBusy}
              />
              <Button
                onClick={submitRegister}
                disabled={activationBusy || !regUsername || !regPassword}
              >
                {activationBusy ? 'Speichere…' : 'Konto erstellen'}
              </Button>
            </>
          )}
          {activationMsg && (
            <p style={{ fontSize: '0.85rem', margin: 0, color: activationMsg.kind === 'ok' ? '#15803d' : '#b91c1c' }}>
              {activationMsg.text}
            </p>
          )}
        </section>

        <hr className="border-gray-200" style={{ border: 0, borderTopWidth: '1px', borderTopStyle: 'solid', margin: 0 }} />

        <section style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>Anmelden</h2>
          <Input
            placeholder="Benutzername"
            value={loginUsername}
            onChange={(e) => setLoginUsername(e.target.value)}
            disabled={loginBusy}
          />
          <Input
            type="password"
            placeholder="Passwort"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            disabled={loginBusy}
          />
          <Button
            onClick={submitLogin}
            disabled={loginBusy || !loginUsername || !loginPassword}
          >
            {loginBusy ? 'Prüfe…' : 'Anmelden'}
          </Button>
          {loginMsg && (
            <p style={{ fontSize: '0.85rem', margin: 0, color: loginMsg.kind === 'ok' ? '#15803d' : '#b91c1c' }}>
              {loginMsg.text}
            </p>
          )}
        </section>

        <hr className="border-gray-200" style={{ border: 0, borderTopWidth: '1px', borderTopStyle: 'solid', margin: 0 }} />

        <section style={{ display: 'flex', justifyContent: 'center' }}>
          <Button asChild variant="outline">
            <a href="mailto:">Kontakt</a>
          </Button>
        </section>
      </div>
    </div>
  );
}
