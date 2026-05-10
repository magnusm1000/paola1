"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Button } from "../../../components/ui/button";
import {
  ArrowLeft,
  UserRound,
  Link2,
  ShieldCheck,
  Palette,
  Trophy,
  Moon,
  Save,
  Languages,
  Bookmark,
} from "lucide-react";
import { useRouter } from "next/navigation";
//import { useToast } from '../../../hooks/use-toast';
import { User } from "../../../types/db";
import { useTranslation } from "../../../hooks/useTranslation";

export default function EditProfilePage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  // const { toast } = useToast();

  // Aus Datenbank auslesen
  const [name, setName] = useState("");
  const [gateConnected, setGateConnected] = useState(true);
  const [dataShared, setDataShared] = useState(true);
  const [showGamification, setShowGamification] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoBookmark, setAutoBookmark] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  // 0 = Deutsch, 1 = Englisch (Spalte "language" in der User-Tabelle)
  const [language, setLanguage] = useState<0 | 1>(0);

  // Markiert Felder als geändert, sobald der User irgendetwas anpasst
  const markDirty = () => setHasUnsavedChanges(true);

  // Browser-Refresh / Tab schließen abfangen, solange ungespeicherte Änderungen existieren
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleBack = () => {
    if (hasUnsavedChanges && !window.confirm(t.profileEditUnsavedAlert)) {
      return;
    }
    router.back();
  };

  // Daten beim Start laden
  useEffect(() => {
    const loadUserData = async () => {
      // Namen aus localStorage laden
      const savedName = localStorage.getItem("userName");
      setName(savedName || "Max Mustermann");

      console.log("USer Name:", savedName);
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
          document.body.classList.add("dark");
        } else {
          document.body.classList.remove("dark");
        }

        // Sprache aus DB laden (0 = DE, 1 = EN)
        const langFlag = data.user.language === 1 || data.user.language === true ? 1 : 0;
        setLanguage(langFlag as 0 | 1);

        // Auto-Bookmark Flag aus DB laden
        setAutoBookmark(data.user.auto_bookmark === 1 || data.user.auto_bookmark === true);

        // Preferences sicher verarbeiten (DB kann Objekt oder JSON-String liefern)
        if (data.user.preferences) {
          const prefs =
            typeof data.user.preferences === "string" ? JSON.parse(data.user.preferences) : data.user.preferences;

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
      localStorage.setItem("userName", name);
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
          language: language ? 1 : 0,
          auto_bookmark: autoBookmark ? 1 : 0,
        };
        const response = await fetch(`/paola/api/user/update`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateUser),
        });
        if (!response.ok) {
          console.error("Failed to save user data");
        }
      }
      // localStorage direkt setzen, damit useTranslation() beim nächsten Mount passt
      const newLang = language === 1 ? "EN" : "DE";
      const prevLang = localStorage.getItem("appLang");
      localStorage.setItem("appLang", newLang);
      setHasUnsavedChanges(false);
      alert(t.profileEditSaveSuccess);
      // Bei Sprachwechsel neu laden, damit alle Texte aktualisiert werden
      if (prevLang !== newLang) {
        window.location.reload();
      }
    } catch (e) {
      console.error("Fehler beim Speichern", e);
    } finally {
      setIsSaving(false);
    }
  };

  const initial = (name?.trim()?.[0] ?? "?").toUpperCase();
  const accent = "#15803d";

  return (
    <div className="container flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-white px-4">
        <button
          type="button"
          onClick={handleBack} // option zum zurücknavigieren, mit Warnung bei ungespeicherten Änderungen
          aria-label={t.profileEditBack}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold">{t.profileEditTitle}</h1>
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          {/* Profil-Übersicht */}
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div
                className="flex shrink-0 items-center justify-center rounded-full text-2xl font-semibold"
                // profilbild kreis mit dem ersten buchstaben von namen
                style={{
                  width: "4rem",
                  height: "4rem",
                  minWidth: "4rem",
                  backgroundColor: "#dcfce7",
                  color: accent,
                }}
              >
                {initial}
              </div>
              <div className="min-w-10">
                <div className="truncate text-lg font-semibold">{name || t.profileEditUnknownUser}</div>
                <div className="text-sm text-gray-500">{t.profileEditLoggedIn}</div>
              </div>

              <Button
                size="lg"
                onClick={handleSave}
                disabled={isSaving}
                className="ml-auto shadow-md hover:shadow-lg transition-shadow text-base font-semibold"
                style={{
                  backgroundColor: accent,
                  color: "#ffffff",
                  border: `1px solid ${accent}`,
                }}
              >
                <Save className="mr-2 h-5 w-5" />
                {isSaving ? t.profileEditSaving : t.profileEditSaveButton}
              </Button>
            </CardContent>
          </Card>

          {/* Einstellungs-Karten als Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
              alignItems: "stretch",
            }}
          >
            {/* Persönliche Informationen */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <UserRound className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditPersonalTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditPersonalDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t.profileEditNameLabel}</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      markDirty();
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Integration */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Link2 className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditIntegrationTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditIntegrationDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <label htmlFor="gate-connection" className="flex flex-col space-y-1 pr-4">
                    <span className="text-sm font-medium">{t.profileEditGateLabel}</span>
                    <span className="text-sm text-gray-500">{t.profileEditGateDesc}</span>
                  </label>
                  <input
                    type="checkbox"
                    id="gate-connection"
                    checked={gateConnected}
                    onChange={(e) => {
                      setGateConnected(e.target.checked);
                      markDirty();
                    }}
                    className="mt-1 shrink-0 rounded border-gray-300"
                    style={{ width: "1.25rem", height: "1.25rem", accentColor: accent }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Datenschutz */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditPrivacyTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditPrivacyDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <label htmlFor="data-sharing" className="flex flex-col space-y-1 pr-4">
                    <span className="text-sm font-medium">{t.profileEditDataSharingLabel}</span>
                    <span className="text-sm text-gray-500">{t.profileEditDataSharingDesc}</span>
                  </label>
                  <input
                    type="checkbox"
                    id="data-sharing"
                    checked={dataShared}
                    onChange={(e) => {
                      setDataShared(e.target.checked);
                      markDirty();
                    }}
                    className="mt-1 shrink-0 rounded border-gray-300"
                    style={{ width: "1.25rem", height: "1.25rem", accentColor: accent }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Lesezeichen */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bookmark className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditBookmarksTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditBookmarksDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <label htmlFor="auto-bookmark" className="flex flex-col space-y-1 pr-4">
                    <span className="text-sm font-medium">{t.profileEditAutoBookmarkLabel}</span>
                    <span className="text-sm text-gray-500">{t.profileEditAutoBookmarkDesc}</span>
                  </label>
                  <input
                    type="checkbox"
                    id="auto-bookmark"
                    checked={autoBookmark}
                    onChange={(e) => {
                      setAutoBookmark(e.target.checked);
                      markDirty();
                    }}
                    className="mt-1 shrink-0 rounded border-gray-300"
                    style={{ width: "1.25rem", height: "1.25rem", accentColor: accent }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sprache */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Languages className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditLanguageTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditLanguageDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex gap-2">
                  {(
                    [
                      { value: 0, label: t.profileEditLanguageGerman },
                      { value: 1, label: t.profileEditLanguageEnglish },
                    ] as const
                  ).map((opt) => {
                    const active = language === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setLanguage(opt.value);
                          markDirty();
                        }}
                        className="flex-1 rounded-md border px-3 py-2 text-sm font-medium"
                        style={{
                          backgroundColor: active ? accent : "transparent",
                          color: active ? "#ffffff" : undefined,
                          borderColor: active ? accent : "#d1d5db",
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Darstellung */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Palette className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditAppearanceTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditAppearanceDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <label htmlFor="dark-mode" className="flex flex-col space-y-1 pr-4">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Moon className="h-4 w-4 text-gray-500" />
                      {t.profileEditDarkModeLabel}
                    </span>
                    <span className="text-sm text-gray-500">{t.profileEditDarkModeDesc}</span>
                  </label>
                  <input
                    type="checkbox"
                    id="dark-mode"
                    checked={darkMode}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setDarkMode(next);
                      if (next) {
                        document.body.classList.add("dark");
                      } else {
                        document.body.classList.remove("dark");
                      }
                      markDirty();
                    }}
                    className="mt-1 shrink-0 rounded border-gray-300"
                    style={{ width: "1.25rem", height: "1.25rem", accentColor: accent }}
                  />
                </div>

                <div className="flex items-start justify-between gap-4">
                  <label htmlFor="gamification" className="flex flex-col space-y-1 pr-4">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Trophy className="h-4 w-4 text-gray-500" />
                      {t.profileEditGamificationLabel}
                    </span>
                    <span className="text-sm text-gray-500">{t.profileEditGamificationDesc}</span>
                  </label>
                  <input
                    type="checkbox"
                    id="gamification"
                    checked={showGamification}
                    onChange={(e) => {
                      setShowGamification(e.target.checked);
                      markDirty();
                    }}
                    className="mt-1 shrink-0 rounded border-gray-300"
                    style={{ width: "1.25rem", height: "1.25rem", accentColor: accent }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
