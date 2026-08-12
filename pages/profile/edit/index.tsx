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
  GraduationCap,
  FlaskConical,
} from "lucide-react";
import { useRouter } from "next/navigation";
//import { useToast } from '../../../hooks/use-toast';
import { User } from "../../../types/db";

import { useTranslation } from "../../../hooks/useTranslation";
import { useCourse } from "../../../contexts/CourseContext";
import { useStudy } from "../../../contexts/StudyContext";

export default function EditProfilePage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { refresh: refreshCourses } = useCourse();
  const { studies, refresh: refreshStudies } = useStudy();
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

  // Kurs-Beitritt über Kurscode
  const [joinCode, setJoinCode] = useState("");
  const [joinBusy, setJoinBusy] = useState(false);
  const [joinMsg, setJoinMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Studien-Beitritt über Studiencode
  const [studyJoinCode, setStudyJoinCode] = useState("");
  const [studyJoinBusy, setStudyJoinBusy] = useState(false);
  const [studyJoinMsg, setStudyJoinMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Markiert Felder als geändert, sobald der User irgendetwas anpasst
  const markDirty = () => setHasUnsavedChanges(true);

  const handleJoinCourse = async () => {
    setJoinMsg(null);
    if (!joinCode) return;
    setJoinBusy(true);
    try {
      const res = await fetch(`/paola/api/course/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: joinCode }),
      });
      const data = await res.json();
      if (data.success) {
        const text =
          data.alreadyMember && !data.roleUpdated ? t.profileEditJoinCourseAlready : t.profileEditJoinCourseSuccess;
        setJoinMsg({ kind: "ok", text });
        setJoinCode("");
        // CourseContext neu laden damit der neue Kurs sofort erscheint
        await refreshCourses();
      } else {
        setJoinMsg({ kind: "err", text: data.error || t.profileEditJoinCourseError });
      }
    } catch {
      setJoinMsg({ kind: "err", text: t.profileEditJoinCourseError });
    } finally {
      setJoinBusy(false);
    }
  };

  const handleJoinStudy = async () => {
    setStudyJoinMsg(null);
    if (!studyJoinCode) return;
    setStudyJoinBusy(true);
    try {
      const res = await fetch(`/paola/api/study/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: studyJoinCode }),
      });
      const data = await res.json();
      if (data.success) {
        const text =
          data.alreadyMember && !data.roleUpdated ? t.profileEditJoinStudyAlready : t.profileEditJoinStudySuccess;
        setStudyJoinMsg({ kind: "ok", text });
        setStudyJoinCode("");
        // StudyContext und CourseContext neu laden (Demo-Kurs kann entfallen sein)
        await Promise.all([refreshStudies(), refreshCourses()]);
      } else {
        setStudyJoinMsg({ kind: "err", text: data.error || t.profileEditJoinStudyError });
      }
    } catch {
      setStudyJoinMsg({ kind: "err", text: t.profileEditJoinStudyError });
    } finally {
      setStudyJoinBusy(false);
    }
  };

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
      const savedName = localStorage.getItem("userName");
      setName(savedName || "Max Mustermann");

      try {
        const [userRes, prefsRes] = await Promise.all([
          fetch(`/paola/api/user/get`),
          fetch(`/paola/api/user/preferences`),
        ]);
        const userData = await userRes.json();
        const prefsData = await prefsRes.json();

        if (!userData.user) {
          console.error("Keine Userdaten gefunden");
          return;
        }

        setUser(userData.user);
        if (userData.user.nickname) {
          setName(userData.user.nickname);
        }

        const prefs = prefsData?.preferences;
        if (!prefs) return;

        const isDark = prefs.dark_mode === 1 || prefs.dark_mode === true;
        setDarkMode(isDark);
        if (isDark) {
          document.body.classList.add("dark");
        } else {
          document.body.classList.remove("dark");
        }

        const langFlag = prefs.language === 1 || prefs.language === true ? 1 : 0;
        setLanguage(langFlag as 0 | 1);

        setAutoBookmark(prefs.auto_bookmark === 1 || prefs.auto_bookmark === true);
        setGateConnected(prefs.gate_connected === 1 || prefs.gate_connected === true);
        setDataShared(prefs.data_sharing === 1 || prefs.data_sharing === true);
        setShowGamification(prefs.gamification === 1 || prefs.gamification === true);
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
        const userRes = await fetch(`/paola/api/user/update`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: user.id, nickname: name }),
        });
        if (!userRes.ok) console.error("Failed to save user data");

        const prefsRes = await fetch(`/paola/api/user/preferences`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gate_connected: gateConnected ? 1 : 0,
            data_sharing: dataShared ? 1 : 0,
            gamification: showGamification ? 1 : 0,
            dark_mode: darkMode ? 1 : 0,
            language: language ? 1 : 0,
            auto_bookmark: autoBookmark ? 1 : 0,
          }),
        });
        if (!prefsRes.ok) console.error("Failed to save preferences");
      }
      const newLang = language === 1 ? "EN" : "DE";
      const prevLang = localStorage.getItem("appLang");
      localStorage.setItem("appLang", newLang);
      setHasUnsavedChanges(false);
      alert(t.profileEditSaveSuccess);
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

            {/* Kurs beitreten */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditJoinCourseTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditJoinCourseDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="join-code">{t.profileEditJoinCourseLabel}</Label>
                  <Input
                    id="join-code"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.trim())}
                    disabled={joinBusy}
                  />
                </div>
                <Button
                  onClick={handleJoinCourse}
                  disabled={joinBusy || !joinCode}
                  style={{ backgroundColor: accent, color: "#ffffff", border: `1px solid ${accent}` }}
                >
                  {joinBusy ? t.profileEditJoinCourseJoining : t.profileEditJoinCourseButton}
                </Button>
                {joinMsg && (
                  <p className="text-sm" style={{ color: joinMsg.kind === "ok" ? "#15803d" : "#b91c1c" }}>
                    {joinMsg.text}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Studie beitreten */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditJoinStudyTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditJoinStudyDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="study-join-code">{t.profileEditJoinStudyLabel}</Label>
                  <Input
                    id="study-join-code"
                    value={studyJoinCode}
                    onChange={(e) => setStudyJoinCode(e.target.value.trim())}
                    disabled={studyJoinBusy}
                  />
                </div>
                <Button
                  onClick={handleJoinStudy}
                  disabled={studyJoinBusy || !studyJoinCode}
                  style={{ backgroundColor: accent, color: "#ffffff", border: `1px solid ${accent}` }}
                >
                  {studyJoinBusy ? t.profileEditJoinStudyJoining : t.profileEditJoinStudyButton}
                </Button>
                {studyJoinMsg && (
                  <p className="text-sm" style={{ color: studyJoinMsg.kind === "ok" ? "#15803d" : "#b91c1c" }}>
                    {studyJoinMsg.text}
                  </p>
                )}
                {studies.length > 0 && (
                  <div className="pt-2">
                    <p className="text-sm font-medium">{t.profileEditMyStudies}</p>
                    <ul className="mt-1 space-y-1">
                      {studies.map((s) => (
                        <li key={s.id} className="flex items-center justify-between text-sm text-gray-600">
                          <span className="truncate">{s.title}</span>
                          <span className="ml-2 shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                            {s.role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Integration (noch nicht implementiert -> ausgegraut) */}
            <Card className="relative flex h-full flex-col">
              <span className="absolute right-4 top-4 z-10 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                {t.profileEditComingSoon}
              </span>
              <div className="pointer-events-none flex flex-1 flex-col opacity-50">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Link2 className="h-5 w-5 text-gray-400" />
                    <CardTitle className="text-xl text-gray-400">{t.profileEditIntegrationTitle}</CardTitle>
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
                      disabled
                      className="mt-1 shrink-0 cursor-not-allowed rounded border-gray-300"
                      style={{ width: "1.25rem", height: "1.25rem", accentColor: accent }}
                    />
                  </div>
                </CardContent>
              </div>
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

                {/* Gamifikation noch nicht implementiert -> ausgegraut */}
                <div className="flex items-start justify-between gap-4 opacity-50">
                  <label htmlFor="gamification" className="flex flex-col space-y-1 pr-4">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Trophy className="h-4 w-4 text-gray-500" />
                      {t.profileEditGamificationLabel}
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                        {t.profileEditComingSoon}
                      </span>
                    </span>
                    <span className="text-sm text-gray-500">{t.profileEditGamificationDesc}</span>
                  </label>
                  <input
                    type="checkbox"
                    id="gamification"
                    checked={showGamification}
                    disabled
                    className="mt-1 shrink-0 cursor-not-allowed rounded border-gray-300"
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
