'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Button } from '../../../components/ui/button';
//import { useToast } from '../../../hooks/use-toast';
import { User } from '../../../types/db';

export default function EditProfilePage() {
  const [isSaving, setIsSaving] = useState(false);
 // const { toast } = useToast();

  // Aus Datenbank auslesen
  const [name, setName] = useState('');
  const [gateConnected, setGateConnected] = useState(true);
  const [dataShared, setDataShared] = useState(true);
  const [showGamification, setShowGamification] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [language, setLanguage] = useState('de'); // Standardwert: Deutsch
  const [theme, setTheme] = useState('light'); // Standardwert: Hell
  // Daten beim Start laden

 useEffect(() => {
  const loadUserData = async () => {
    // Namen aus localStorage laden
    const savedName = localStorage.getItem('userName');
    setName(savedName || 'Max Mustermann');

    console.log("USer Name:", savedName)
    try {
      const response = await fetch(`/paola/api/user/get`);
      const data = await response.json();

      if (!data.user) {
        console.error("Keine Userdaten gefunden");
        return;
      }

      setUser(data.user);
      console.log("Loaded user data:", data.user);

      // Dark Mode aus DB laden und auf body anwenden
      const isDark = data.user.dark_mode === 1 || data.user.dark_mode === true;
      setDarkMode(isDark);
      if (isDark) {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }

      // Preferences sicher verarbeiten (DB kann Objekt oder JSON-String liefern)
      if (data.user.preferences) {
        const prefs = typeof data.user.preferences === 'string'
          ? JSON.parse(data.user.preferences)
          : data.user.preferences;

        setGateConnected(prefs.gate === true || prefs.gate === 1);
        setDataShared(prefs.dataSharing === true || prefs.dataSharing === 1);
        setShowGamification(prefs.gamification === true || prefs.gamification === 1);

       // if (prefs.language) setLanguage(prefs.language);
      // if (prefs.theme) setTheme(prefs.theme);
      }

      // Optionaler: Benutzername aus DB statt localStorage
      if (data.user.nickname) {
        setName(data.user.nickname);
      }

    } catch (err) {
      console.error("Fehler beim Abrufen der Benutzerdaten", err);
    }
  };

  loadUserData();
}, []);



  // Speichern aller Änderungen
  const handleSave = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem('userName', name);
      if (user) {
        const preferences = {
          gate: gateConnected ? true : false,
          dataSharing: dataShared ? true : false,
          gamification: showGamification ? true : false,
        };
        const updateUser = {
          ...user,
          nickname: name,
          preferences: JSON.stringify(preferences),
          dark_mode: darkMode ? 1 : 0,
        };
        const response = await fetch(`/paola/api/user/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateUser),
        });
        if (!response.ok) {
          console.error("Failed to save user data");
        }
      }
      alert('Vielen Dank für die Teilnahme!\nDie Ergebnisse wurden erfolgreich übermittelt.');
    } catch (e) {
      console.error("Fehler beim Speichern", e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Profil bearbeiten</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-lg gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Persönliche Informationen</CardTitle>
              <CardDescription>Aktualisieren Sie den angezeigten Namen.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Einstellungen</CardTitle>
              <CardDescription>Passen Sie Ihre App-Einstellungen an.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <label htmlFor="gate-connection" className="flex flex-col space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Anbindung an GATE</span>
                  <span className="text-sm font-medium leading-none">
                    Verbinden Sie Ihr Konto mit dem GATE-System, um Auswertungen hierzu einzusehen.
                  </span>
                </label>
                <input
                  type="checkbox"
                  id="gate-connection"
                  checked={gateConnected}
                  onChange={(e) => setGateConnected(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="data-sharing" className="flex flex-col space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Datenfreigabe für Lehrende</span>
                  <span className="text-sm font-medium leading-none">
                    Erlauben Sie Lehrenden und Tutoren, Daten wie offene Fragen (pseudonymisiert) einzusehen.
                  </span>
                </label>
                <input
                  type="checkbox"
                  id="data-sharing"
                  checked={dataShared}
                  onChange={(e) => setDataShared(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="gamification" className="flex flex-col space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Gamifikation-Elemente einblenden</span>
                  <span className="text-sm font-medium leading-none">
                    Zeigen oder verbergen Sie u.a. Badges und Meilensteine.
                  </span>
                </label>
                <input
                  type="checkbox"
                  id="gamification"
                  checked={showGamification}
                  onChange={(e) => setShowGamification(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="dark-mode" className="flex flex-col space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Dark Mode</span>
                  <span className="text-sm font-medium leading-none">
                    Dunkles Farbschema für die App aktivieren.
                  </span>
                </label>
                <input
                  type="checkbox"
                  id="dark-mode"
                  checked={darkMode}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setDarkMode(next);
                    if (next) {
                      document.body.classList.add('dark');
                    } else {
                      document.body.classList.remove('dark');
                    }
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>
            </CardContent>
          </Card>
        {/*    <Card>
            <CardHeader>
              <CardTitle>Weitere Einstellungen</CardTitle>
              <CardDescription>Design und Spracheinstellungen</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="theme">Design</Label>
                <select id="theme" className="w-full rounded border border-gray-300 bg-white px-3 py-2">
                  <option value="light">Hell</option> 
                  <option value="dark">Dunkel</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="language">Sprache</Label>
<select 
    id="language" 
    className="w-full rounded border border-gray-300 bg-white px-3 py-2"
    value={language} // ⬅️ Aktuellen Wert anzeigen
    onChange={(e) => setLanguage(e.target.value)} // ⬅️ Wert bei Änderung aktualisieren
>
    <option value="de">Deutsch</option> 
    <option value="en">Englisch</option>
</select>
              </div>
            </CardContent>
          </Card>*/}
          <Button className="border border-grey-700 hover:border-white-800" onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Speichern...' : 'Änderungen speichern'}
          </Button>
        </div>
      </main>
    </div>
  );
}
