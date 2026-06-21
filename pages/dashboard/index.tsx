"use client";

import Head from "next/head";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import {
  Users,
  Activity,
  Clock,
  CheckCircle2,
  MessageCircleQuestion,
  Eye,
  EyeOff,
  Search,
  GraduationCap,
  FlaskConical,
  BookOpen,
  Flame,
  Smile,
  Plus,
  Trash2,
  Copy,
  Check,
  KeyRound,
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";
import { roleLabel } from "../../utils/courseRoleLabels";
import { CourseRole } from "../../types/db";

const rootURL = process.env.NEXT_PUBLIC_ROOT_URL ?? "";

// mock data

type Participant = {
  id: string;
  pseudonym: string;
  courseId: number;
  lastActive: string;
  progress: number; // 0..100
  mood: keyof typeof MOODS;
  // Werte für die Teilnehmer-Vorschau
  learningTimeMin: number;
  tasksDone: number;
  openTasks: number;
  streak: number;
};

type Course = {
  id: number;
  title: string;
  participants: number;
  progress: number;
};

// Mock-Aktivierungscode (spiegelt course_activation_code im Backend)
type ActivationCode = {
  id: string;
  courseId: number;
  code: string;
  role: CourseRole;
  active: boolean;
  uses: number;
  maxUses: number | null;
};

const MOODS = {
  perfect: { label: "😄", color: "#0d9488" },
  good: { label: "🙂", color: "#16a34a" },
  satisfactory: { label: "😐", color: "#ca8a04" },
  sufficient: { label: "😕", color: "#d97706" },
  failed: { label: "😟", color: "#dc2626" },
} as const;

const PARTICIPANTS: Participant[] = [
  {
    id: "ra86kog",
    pseudonym: "Teilnehmer 1",
    courseId: 1,
    lastActive: "vor 5 Min",
    progress: 82,
    mood: "good",
    learningTimeMin: 312,
    tasksDone: 18,
    openTasks: 3,
    streak: 6,
  },
  {
    id: "ra86koh",
    pseudonym: "Teilnehmer 2",
    courseId: 1,
    lastActive: "vor 2 Std",
    progress: 64,
    mood: "satisfactory",
    learningTimeMin: 198,
    tasksDone: 12,
    openTasks: 5,
    streak: 2,
  },
  {
    id: "ra86koj",
    pseudonym: "Teilnehmer 3",
    courseId: 1,
    lastActive: "gestern",
    progress: 91,
    mood: "perfect",
    learningTimeMin: 405,
    tasksDone: 24,
    openTasks: 1,
    streak: 11,
  },
  {
    id: "ra86kok",
    pseudonym: "Teilnehmer 4",
    courseId: 1,
    lastActive: "vor 3 Tagen",
    progress: 38,
    mood: "sufficient",
    learningTimeMin: 92,
    tasksDone: 6,
    openTasks: 9,
    streak: 0,
  },
  {
    id: "ra86kol",
    pseudonym: "Teilnehmer 5",
    courseId: 2,
    lastActive: "vor 20 Min",
    progress: 73,
    mood: "good",
    learningTimeMin: 264,
    tasksDone: 15,
    openTasks: 4,
    streak: 4,
  },
  {
    id: "ra86koy",
    pseudonym: "Teilnehmer 6",
    courseId: 2,
    lastActive: "vor 1 Std",
    progress: 55,
    mood: "satisfactory",
    learningTimeMin: 176,
    tasksDone: 10,
    openTasks: 6,
    streak: 3,
  },
  {
    id: "ra86kox",
    pseudonym: "Teilnehmer 7",
    courseId: 2,
    lastActive: "vor 4 Tagen",
    progress: 19,
    mood: "failed",
    learningTimeMin: 41,
    tasksDone: 2,
    openTasks: 12,
    streak: 0,
  },
];

// Aktive Teilnehmende pro Wochentag (Mo–So)
const ACTIVITY = [
  { day: "Mo", value: 41 },
  { day: "Di", value: 53 },
  { day: "Mi", value: 48 },
  { day: "Do", value: 62 },
  { day: "Fr", value: 57 },
  { day: "Sa", value: 22 },
  { day: "So", value: 15 },
];

const COURSES: Course[] = [
  { id: 1, title: "EiP", participants: 124, progress: 71 },
  { id: 2, title: "Analysis I", participants: 98, progress: 64 },
  { id: 3, title: "Statistik (Studie A)", participants: 56, progress: 49 },
];

const INITIAL_CODES: ActivationCode[] = [
  { id: "c1", courseId: 1, code: "EIP-7F3K", role: "student", active: true, uses: 112, maxUses: null },
  { id: "c2", courseId: 1, code: "EIP-TUT9", role: "tutor", active: true, uses: 4, maxUses: 10 },
  { id: "c3", courseId: 2, code: "ANA-2QX8", role: "student", active: true, uses: 84, maxUses: null },
  { id: "c4", courseId: 2, code: "ANA-OLD1", role: "student", active: false, uses: 50, maxUses: 50 },
];

const CODE_ROLES: CourseRole[] = ["student", "tutor", "prof", "forsch"];

// erzeugt einen zufälligen Code wie "EIP-A4K9" aus dem Kurstitel
function generateCode(courseTitle: string) {
  const prefix =
    courseTitle
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 3)
      .toUpperCase() || "CRS";
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${suffix}`;
}

// ============================================================================
// Hilfs-Komponenten
// ============================================================================

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="rounded-lg p-3" style={{ backgroundColor: `${accent}1a` }}>
          <Icon className="h-5 w-5" style={{ color: accent }} />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold leading-tight text-foreground">{value}</p>
          <p className="truncate text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function formatMinutes(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return `${h}h ${m}min`;
}

// ============================================================================
// Seite
// ============================================================================

export default function DashboardPage() {
  const { t } = useTranslation();

  // 'admin' bzw. 'research' – nur für die Rollen-Pille in der Demo
  const [role, setRole] = useState<"teacher" | "scientist">("scientist");
  const [selectedId, setSelectedId] = useState<string>("");
  const [search, setSearch] = useState("");

  // Kurs-Filter (oben) + lokaler (Mock-)Zustand für Mitglieder & Codes
  const [courseFilter, setCourseFilter] = useState<number | "all">("all");
  const [members, setMembers] = useState<Participant[]>(PARTICIPANTS);
  const [codes, setCodes] = useState<ActivationCode[]>(INITIAL_CODES);
  const [newRole, setNewRole] = useState<CourseRole>("student");
  const [newMaxUses, setNewMaxUses] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const courseTitle = (id: number) => COURSES.find((c) => c.id === id)?.title ?? "—";

  const inCourse = (p: Participant) => courseFilter === "all" || p.courseId === courseFilter;

  const selected = useMemo(() => members.find((p) => p.id === selectedId) ?? null, [members, selectedId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter(
      (p) => inCourse(p) && (!q || p.id.toLowerCase().includes(q) || p.pseudonym.toLowerCase().includes(q))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, members, courseFilter]);

  // Teilnehmende für den Verwaltungsbereich (folgt dem Kurs-Filter)
  const membersForCourse = useMemo(() => members.filter(inCourse), [members, courseFilter]);
  // Codes nur, wenn genau ein Kurs gewählt ist
  const codesForCourse = useMemo(
    () => (courseFilter === "all" ? [] : codes.filter((c) => c.courseId === courseFilter)),
    [codes, courseFilter]
  );

  function removeMember(id: string) {
    setMembers((prev) => prev.filter((p) => p.id !== id));
    if (selectedId === id) setSelectedId("");
  }

  function createCode() {
    if (courseFilter === "all") return;
    const parsed = parseInt(newMaxUses, 10);
    const maxUses = newMaxUses.trim() !== "" && !Number.isNaN(parsed) && parsed > 0 ? parsed : null;
    const next: ActivationCode = {
      id: `c${Date.now()}`,
      courseId: courseFilter,
      code: generateCode(courseTitle(courseFilter)),
      role: newRole,
      active: true,
      uses: 0,
      maxUses,
    };
    setCodes((prev) => [next, ...prev]);
    setNewMaxUses("");
  }

  function toggleCode(id: string) {
    setCodes((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  }

  function deleteCode(id: string) {
    setCodes((prev) => prev.filter((c) => c.id !== id));
  }

  async function copyCode(c: ActivationCode) {
    try {
      await navigator.clipboard.writeText(c.code);
      setCopiedId(c.id);
      setTimeout(() => setCopiedId((cur) => (cur === c.id ? null : cur)), 1500);
    } catch {
      // Clipboard kann in manchen Umgebungen fehlen – im Mock ignorieren
    }
  }

  const maxActivity = Math.max(...ACTIVITY.map((a) => a.value));

  return (
    <div className="min-h-screen p-4">
      <Head>
        <title>{t.dashTitle} – Paola</title>
        <link rel="icon" href={`${rootURL}/paola/favicon.ico`} />
      </Head>

      <div className="mx-auto w-full max-w-6xl space-y-6">
        {/* Kopfzeile */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{t.dashTitle}</h1>
            <p className="text-sm text-muted-foreground">{t.dashSubtitle}</p>
          </div>
          {/* Rollen-Umschalter (Demo) */}
          <div className="inline-flex rounded-full border bg-white p-1 text-sm">
            <button
              onClick={() => setRole("teacher")}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition-colors ${
                role === "teacher"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              {t.dashRoleTeacher}
            </button>
            <button
              onClick={() => setRole("scientist")}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition-colors ${
                role === "scientist"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              {t.dashRoleScientist}
            </button>
          </div>
        </div>

        {/* Demo-Hinweis */}
        <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <Eye className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t.dashDemoNotice}</span>
        </div>

        {/* Kurs-Filter */}
        <div className="flex flex-col gap-2 rounded-lg border bg-white p-3 sm:flex-row sm:items-center">
          <span className="flex items-center gap-2 text-sm font-medium text-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            {t.dashCourseFilterLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCourseFilter("all")}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                courseFilter === "all"
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-input text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.dashCourseFilterAll}
            </button>
            {COURSES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCourseFilter(c.id)}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  courseFilter === c.id
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-input text-muted-foreground hover:text-foreground"
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>

        {/* Kennzahlen */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <StatCard icon={Users} label={t.dashStatParticipants} value="278" accent="#2563eb" />
          <StatCard icon={Activity} label={t.dashStatActive} value="164" accent="#16a34a" />
          <StatCard icon={Clock} label={t.dashStatAvgTime} value="3h 42m" accent="#7c3aed" />
          <StatCard icon={CheckCircle2} label={t.dashStatCompletion} value="61%" accent="#0d9488" />
          <StatCard icon={MessageCircleQuestion} label={t.dashStatOpenQuestions} value="23" accent="#d97706" />
        </div>

        {/* Perspektiven-Umschalter (Kernfunktion) */}
        <Card className="border-blue-200 bg-blue-50/40">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3">
                <Eye className="h-5 w-5 text-blue-700" />
              </div>
              <div>
                <CardTitle className="text-lg text-blue-900">{t.dashPerspectiveTitle}</CardTitle>
                <CardDescription>{t.dashPerspectiveDesc}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full cursor-pointer rounded-md border border-input bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring sm:w-72"
              >
                <option value="">{t.dashPerspectiveOwn}</option>
                {membersForCourse.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} · {p.pseudonym} ({courseTitle(p.courseId)})
                  </option>
                ))}
              </select>

              {selected && (
                <Button variant="outline" size="sm" onClick={() => setSelectedId("")}>
                  <EyeOff className="h-4 w-4" />
                  {t.dashExitPerspective}
                </Button>
              )}
            </div>

            {/* Aktiver Perspektiven-Banner */}
            {selected && (
              <div className="flex flex-col gap-2 rounded-md border border-blue-300 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-blue-900">
                  {t.dashViewingAs}{" "}
                  <span className="font-semibold">
                    {selected.id} · {selected.pseudonym}
                  </span>
                </p>
                <Button asChild size="sm">
                  {/* würde später die echte Teilnehmer-Ansicht mit dieser ID laden */}
                  <Link href={`/?as=${selected.id}`}>{t.dashOpenParticipantView}</Link>
                </Button>
              </div>
            )}

            {/* Vorschau der Teilnehmer-Ansicht */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t.dashParticipantPreview}
              </p>
              <div className="rounded-lg border-2 border-dashed border-blue-200 bg-white p-4">
                {selected ? (
                  <ParticipantPreview p={selected} t={t} />
                ) : (
                  <p className="py-8 text-center text-sm text-muted-foreground">{t.dashNoSelection}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Teilnehmende verwalten (Mitglieder entfernen + Aktivierungscodes) */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-3">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{t.dashManageTitle}</CardTitle>
                <CardDescription>
                  {t.dashManageDesc}
                  {courseFilter !== "all" && (
                    <span className="font-medium text-foreground"> · {courseTitle(courseFilter)}</span>
                  )}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-6 lg:grid-cols-2">
            {/* Mitglieder */}
            <div>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t.dashMembersTitle} ({membersForCourse.length})
              </h3>
              <div className="divide-y rounded-lg border">
                {membersForCourse.length === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-muted-foreground">{t.dashNoMembers}</p>
                ) : (
                  membersForCourse.map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-2 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{m.pseudonym}</p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">
                          {m.id} · {courseTitle(m.courseId)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => removeMember(m.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        {t.dashRemoveMember}
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Aktivierungscodes */}
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <KeyRound className="h-3.5 w-3.5" />
                {t.dashCodesTitle}
              </h3>
              {courseFilter === "all" ? (
                <div className="rounded-lg border-2 border-dashed bg-gray-50/50 px-3 py-8 text-center text-sm text-muted-foreground">
                  {t.dashCodePickCourse}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">{t.dashCodesDesc}</p>

                  {/* Code-Erstellung */}
                  <div className="flex flex-wrap items-end gap-2 rounded-md border bg-gray-50/50 p-3">
                    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                      {t.dashCodeRoleLabel}
                      <div className="flex flex-wrap gap-1">
                        {CODE_ROLES.map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setNewRole(r)}
                            className={`rounded-md border px-2 py-1.5 text-sm font-medium transition-colors ${
                              newRole === r
                                ? "border-green-600 bg-green-600 text-white"
                                : "border-input text-foreground hover:bg-gray-50"
                            }`}
                          >
                            {roleLabel(r, t)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                      {t.dashCodeMaxUses}
                      <input
                        type="number"
                        min={1}
                        value={newMaxUses}
                        onChange={(e) => setNewMaxUses(e.target.value)}
                        placeholder={t.dashCodeMaxUsesPlaceholder}
                        className="w-28 rounded-md border border-input bg-white px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </label>
                    <Button size="sm" onClick={createCode}>
                      <Plus className="h-4 w-4" />
                      {t.dashCreateCode}
                    </Button>
                  </div>

                  {/* Code-Liste */}
                  <div className="divide-y rounded-lg border">
                    {codesForCourse.length === 0 ? (
                      <p className="px-3 py-6 text-center text-sm text-muted-foreground">{t.dashNoCodes}</p>
                    ) : (
                      codesForCourse.map((c) => (
                        <div key={c.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                          <span className="font-mono text-sm font-semibold text-foreground">{c.code}</span>
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary">
                            {roleLabel(c.role, t)}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] ${
                              c.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {c.active ? t.dashCodeActive : t.dashCodeInactive}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {t.dashCodeUses}: {c.uses} / {c.maxUses ?? t.dashCodeUnlimited}
                          </span>
                          <div className="ml-auto flex items-center gap-1">
                            <Button variant="ghost" size="sm" title={t.dashCodeCopy} onClick={() => copyCode(c)}>
                              {copiedId === c.id ? (
                                <Check className="h-4 w-4 text-green-600" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => toggleCode(c.id)}>
                              {c.active ? t.dashCodeDeactivate : t.dashCodeActivate}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => deleteCode(c.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Teilnehmenden-Tabelle */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t.dashParticipantsTitle}</CardTitle>
              <CardDescription>{t.dashParticipantsDesc}</CardDescription>
              <div className="relative mt-2">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.dashSearchPlaceholder}
                  className="w-full rounded-md border border-input bg-background py-1.5 pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-y bg-gray-50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="px-4 py-2 font-medium">{t.dashColId}</th>
                      <th className="px-4 py-2 font-medium">{t.dashColName}</th>
                      <th className="hidden px-4 py-2 font-medium md:table-cell">{t.dashColCourse}</th>
                      <th className="hidden px-4 py-2 font-medium sm:table-cell">{t.dashColLastActive}</th>
                      <th className="px-4 py-2 font-medium">{t.dashColProgress}</th>
                      <th className="px-4 py-2 text-center font-medium">{t.dashColMood}</th>
                      <th className="px-4 py-2 text-right font-medium">{t.dashColAction}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => {
                      const isSelected = p.id === selectedId;
                      return (
                        <tr
                          key={p.id}
                          className={`border-b transition-colors hover:bg-gray-50 ${isSelected ? "bg-blue-50" : ""}`}
                        >
                          <td className="px-4 py-2 font-mono text-xs">{p.id}</td>
                          <td className="px-4 py-2">{p.pseudonym}</td>
                          <td className="hidden px-4 py-2 text-muted-foreground md:table-cell">
                            {courseTitle(p.courseId)}
                          </td>
                          <td className="hidden px-4 py-2 text-muted-foreground sm:table-cell">{p.lastActive}</td>
                          <td className="px-4 py-2">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-200">
                                <div className="h-full rounded-full bg-primary" style={{ width: `${p.progress}%` }} />
                              </div>
                              <span className="text-xs text-muted-foreground">{p.progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-2 text-center text-base" title={p.mood}>
                            {MOODS[p.mood].label}
                          </td>
                          <td className="px-4 py-2 text-right">
                            <Button
                              variant={isSelected ? "secondary" : "ghost"}
                              size="sm"
                              onClick={() => setSelectedId(p.id)}
                            >
                              <Eye className="h-4 w-4" />
                              {t.dashViewAs}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Aktivitäts-Diagramm */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{t.dashActivityTitle}</CardTitle>
              <CardDescription>{t.dashActivityDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex h-44 items-end justify-between gap-2">
                {ACTIVITY.map((a) => (
                  <div key={a.day} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[10px] text-muted-foreground">{a.value}</span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="w-full rounded-t bg-primary/80 transition-all hover:bg-primary"
                        style={{ height: `${(a.value / maxActivity) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{a.day}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kurse & Studien */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{t.dashCoursesTitle}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COURSES.map((c) => (
              <div key={c.id} className="rounded-lg border p-4 transition-shadow hover:shadow-md">
                <div className="mb-3 flex items-center gap-2">
                  <div className="rounded-md bg-primary/10 p-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                  <h3 className="font-semibold">{c.title}</h3>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-lg font-bold">{c.participants}</p>
                    <p className="text-xs text-muted-foreground">{t.dashCourseParticipants}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">{c.progress}%</p>
                    <p className="text-xs text-muted-foreground">{t.dashCourseProgress}</p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${c.progress}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// Teilnehmer-Vorschau – mockt das, was der/die Teilnehmer:in sehen würde
// ============================================================================

function ParticipantPreview({ p, t }: { p: Participant; t: ReturnType<typeof useTranslation>["t"] }) {
  const tiles = [
    { icon: Clock, label: t.dashPreviewLearningTime, value: formatMinutes(p.learningTimeMin), color: "#7c3aed" },
    { icon: CheckCircle2, label: t.dashPreviewTasksDone, value: String(p.tasksDone), color: "#0d9488" },
    { icon: MessageCircleQuestion, label: t.dashPreviewOpenTasks, value: String(p.openTasks), color: "#d97706" },
    { icon: Flame, label: t.dashPreviewStreak, value: `${p.streak}`, color: "#dc2626" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">
          {t.welcome}, <span className="text-primary">{p.pseudonym}</span>
        </p>
        <span className="flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-muted-foreground">
          <Smile className="h-3.5 w-3.5" style={{ color: MOODS[p.mood].color }} />
          {t.dashPreviewCurrentMood}: {MOODS[p.mood].label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-md border bg-gray-50/50 p-3">
            <tile.icon className="mb-1 h-4 w-4" style={{ color: tile.color }} />
            <p className="text-lg font-bold leading-tight text-foreground">{tile.value}</p>
            <p className="text-[11px] leading-tight text-muted-foreground">{tile.label}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
          <span>{t.dashColProgress}</span>
          <span>{p.progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div className="h-full rounded-full bg-primary" style={{ width: `${p.progress}%` }} />
        </div>
      </div>
    </div>
  );
}
