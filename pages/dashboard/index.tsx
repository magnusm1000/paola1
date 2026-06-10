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
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

const rootURL = process.env.NEXT_PUBLIC_ROOT_URL ?? "";

// mock data

type Participant = {
  id: string;
  pseudonym: string;
  course: string;
  lastActive: string;
  progress: number; // 0..100
  mood: keyof typeof MOODS;
  // Werte für die Teilnehmer-Vorschau
  learningTimeMin: number;
  tasksDone: number;
  openTasks: number;
  streak: number;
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
    course: "EiP",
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
    course: "EiP",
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
    course: "EiP",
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
    course: "EiP",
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
    course: "Analysis",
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
    course: "Analysis",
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
    course: "Analysis",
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

const COURSES = [
  { id: 1, title: "Analysis I", participants: 124, progress: 71 },
  { id: 2, title: "Lineare Algebra", participants: 98, progress: 64 },
  { id: 3, title: "Statistik (Studie A)", participants: 56, progress: 49 },
];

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

  const selected = useMemo(() => PARTICIPANTS.find((p) => p.id === selectedId) ?? null, [selectedId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PARTICIPANTS;
    return PARTICIPANTS.filter((p) => p.id.toLowerCase().includes(q) || p.pseudonym.toLowerCase().includes(q));
  }, [search]);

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
                className="w-full cursor-pointer appearance-none rounded-md border border-input bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring sm:w-72"
              >
                <option value="">{t.dashPerspectiveOwn}</option>
                {PARTICIPANTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} · {p.pseudonym} ({p.course})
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
                          <td className="hidden px-4 py-2 text-muted-foreground md:table-cell">{p.course}</td>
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
