"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Button } from "../../../components/ui/button";
import {
  ArrowLeft,
  UserRound,
  ShieldCheck,
  Palette,
  Moon,
  Save,
  GraduationCap,
  LogOut,
  Trash2,
  Mail,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { User } from "../../../types/db";
import { useTranslation } from "../../../hooks/useTranslation";
import { useCourse } from "../../../contexts/CourseContext";
import { DeletionReasonDialog } from "../../../components/deletion-reason-dialog";

export default function EditProfilePage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { selectedCourse, selectedCourseId, refresh: refreshCourses } = useCourse();
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Aus Datenbank auslesen
  const [name, setName] = useState("");
  const [dataShared, setDataShared] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // Kurs-Beitritt über Kurscode
  const [joinCode, setJoinCode] = useState("");
  const [joinBusy, setJoinBusy] = useState(false);
  const [joinMsg, setJoinMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Kurs verlassen / Datenlöschung anfragen
  const [leaveBusy, setLeaveBusy] = useState(false);
  const [leaveMsg, setLeaveMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [deletionDialogOpen, setDeletionDialogOpen] = useState(false);
  const [deletionMsg, setDeletionMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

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

  const handleLeaveCourse = async () => {
    setLeaveMsg(null);
    if (selectedCourseId == null) {
      setLeaveMsg({ kind: "err", text: t.profileEditLeaveCourseNone });
      return;
    }
    if (!window.confirm(t.profileEditLeaveCourseConfirm)) return;
    setLeaveBusy(true);
    try {
      const res = await fetch(`/paola/api/course/leave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: selectedCourseId }),
      });
      const data = await res.json();
      if (data.success) {
        setLeaveMsg({ kind: "ok", text: t.profileEditLeaveCourseSuccess });
        await refreshCourses();
      } else {
        setLeaveMsg({ kind: "err", text: data.error || t.profileEditLeaveCourseError });
      }
    } catch {
      setLeaveMsg({ kind: "err", text: t.profileEditLeaveCourseError });
    } finally {
      setLeaveBusy(false);
    }
  };

  const handleRequestDeletion = () => {
    setDeletionMsg(null);
    setDeletionDialogOpen(true);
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

        setDataShared(prefs.data_sharing === 1 || prefs.data_sharing === true);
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
            data_sharing: dataShared ? 1 : 0,
            dark_mode: darkMode ? 1 : 0,
          }),
        });
        if (!prefsRes.ok) console.error("Failed to save preferences");
      }
      setHasUnsavedChanges(false);
      alert(t.profileEditSaveSuccess);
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
              </CardContent>
            </Card>

            {/* Kontakt */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditContactTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditContactDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <a href="mailto:armin.egetenmeier@ifi.lmu.de">{t.profileEditContactTitle}</a>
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
              <CardContent className="flex-1 space-y-4">
                {/* Klarstellung, wer welche Daten zu sehen bekommt */}
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>{t.profileEditPrivacyWhoOnlyYou}</li>
                  <li>{t.profileEditPrivacyWhoCourse}</li>
                  <li>{t.profileEditPrivacyWhoTeaching}</li>
                  <li>{t.profileEditPrivacyWhoResearch}</li>
                </ul>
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

            {/* Kurs verlassen */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <LogOut className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditLeaveCourseTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditLeaveCourseDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                {selectedCourse && <p className="text-sm font-medium text-gray-700">{selectedCourse.title}</p>}
                <Button
                  onClick={handleLeaveCourse}
                  disabled={leaveBusy || selectedCourseId == null}
                  variant="outline"
                  className="text-red-700 border-red-200 hover:bg-red-50"
                >
                  {leaveBusy ? t.profileEditLeaveCourseBusy : t.profileEditLeaveCourseButton}
                </Button>
                {leaveMsg && (
                  <p className="text-sm" style={{ color: leaveMsg.kind === "ok" ? "#15803d" : "#b91c1c" }}>
                    {leaveMsg.text}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Datenlöschung anfragen */}
            <Card className="flex h-full flex-col">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Trash2 className="h-5 w-5" style={{ color: accent }} />
                  <CardTitle className="text-xl">{t.profileEditDeletionTitle}</CardTitle>
                </div>
                <CardDescription>{t.profileEditDeletionDesc}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <Button
                  onClick={handleRequestDeletion}
                  variant="outline"
                  className="text-red-700 border-red-200 hover:bg-red-50"
                >
                  {t.profileEditDeletionButton}
                </Button>
                {deletionMsg && (
                  <p className="text-sm" style={{ color: deletionMsg.kind === "ok" ? "#15803d" : "#b91c1c" }}>
                    {deletionMsg.text}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {deletionDialogOpen && (
        <DeletionReasonDialog
          onClose={() => setDeletionDialogOpen(false)}
          onSubmitted={() => setDeletionMsg({ kind: "ok", text: t.profileEditDeletionRequested })}
          onError={(text) => setDeletionMsg({ kind: "err", text })}
        />
      )}
    </div>
  );
}
