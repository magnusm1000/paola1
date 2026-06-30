"use client";

import Link from "next/link";
import {
  ClipboardList,
  Home,
  LayoutDashboard,
  ClockPlusIcon,
  ListTodoIcon,
  PlusCircle,
  ScanQrCodeIcon,
  Languages,
  HelpCircle,
  Settings,
  Bookmark,
  Target,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "../utils/utils";
import { useEffect, useState } from "react";
import { useTranslation } from "../hooks/useTranslation";
import { useTour } from "../contexts/TourContext";
import { useCourse } from "../contexts/CourseContext";
import CourseSwitcher from "./CourseSwitcher";

export function LanguageSwitcher() {
  const [lang, setLang] = useState("DE");

  // Sprache beim ersten Laden aus dem Speicher holen
  useEffect(() => {
    const savedLang = localStorage.getItem("appLang") || "DE";
    setLang(savedLang);
  }, []);

  const toggleLanguage = () => {
    const newLang = lang === "DE" ? "EN" : "DE";
    setLang(newLang);
    localStorage.setItem("appLang", newLang);
    // Optional: Hier könntest du eine Funktion aufrufen, die die gesamte App übersetzt
    window.location.reload(); // Einfachster Weg, um Texte überall zu aktualisieren
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors border text-sm font-bold text-gray-700"
    >
      <Languages className="h-4 w-4 text-blue-600" />
      <span>{lang}</span>
    </button>
  );
}

export function MainNav() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const [hasNewTask, setHasNewTask] = useState(false);
  const { startTour } = useTour();

  // dark mode und sprache aus db lesen und anwenden
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/paola/api/user/preferences");
        const data = await res.json();
        if (cancelled) return;
        const prefs = data?.preferences;
        const isDark = prefs?.dark_mode === 1 || prefs?.dark_mode === true;
        if (isDark) {
          document.body.classList.add("dark");
        } else {
          document.body.classList.remove("dark");
        }

        // Sprache aus DB mit localStorage abgleichen; bei Abweichung neu laden,
        // damit useTranslation() den aktuellen Wert liest
        const serverLang = prefs?.language === 1 ? "EN" : "DE";
        const currentLang = localStorage.getItem("appLang");
        if (currentLang !== serverLang) {
          localStorage.setItem("appLang", serverLang);
          if (currentLang !== null) {
            window.location.reload();
          }
        }
      } catch (err) {
        console.error("Benutzereinstellungen konnten nicht geladen werden:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // This effect should only run once on mount.
    // So we check a flag in localStorage.
    const tasksVisited = localStorage.getItem("tasksVisited");
    if (tasksVisited !== "true") {
      setHasNewTask(true);
    }
  }, []);

  const handleAufgabenClick = () => {
    if (hasNewTask) {
      localStorage.setItem("tasksVisited", "true");
      setHasNewTask(false);
    }
  };

  const { courses, selectedRole } = useCourse();
  const isTutor = selectedRole === "tutor" || selectedRole === "prof";
  const router = useRouter();

  const handleCourseSwitch = (courseId: number) => {
    const next = courses.find((c) => c.id === courseId);
    const nextIsTutor = next?.role === "tutor" || next?.role === "prof";
    if (nextIsTutor !== isTutor) {
      router.push("/");
    }
  };

  // 3. Definition der Listen (wie in deinem Entwurf)
  const studentItems = [
    { href: "/", icon: Home, label: t.labelhome },
    { href: "/tasks", icon: ClipboardList, label: t.labelquestions },
    { href: "/self_assessment/sheet", icon: ClockPlusIcon, label: t.labellearningTime },
    { href: "/self_assessment", icon: LayoutDashboard, label: t.labelanalysis },
    { href: "/self_assessment/bookmarks", icon: Bookmark, label: t.labelbookmarks },
    { href: "/self_assessment/milestones", icon: Target, label: t.labelmilestones },
  ];

  const tutorItems = [
    { href: "/", icon: Home, label: t.labelhomeTutor },
    { href: "/tasks", icon: ClipboardList, label: t.labeltasksTutor },
    { href: "/tutor", icon: Settings, label: t.labelresultsTutor },
  ];

  // Auswahl der Items basierend auf der Rolle im gewählten Kurs
  const navItems = isTutor ? tutorItems : studentItems;

  return (
    <nav className="fixed top-0 left-0 z-50 w-full border-t bg-white shadow-t-lg">
      <>
        <div className="hidden">
          <LanguageSwitcher />
        </div>
        <nav className="fixed bottom-0 left-0 z-50 w-full border-t bg-white shadow-lg"></nav>
      </>
      <div className="flex h-16 items-center justify-around">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary",
              pathname === item.href && "text-primary"
            )}
          >
            <item.icon className="h-6 w-6" />
            <span className="text-xs font-medium">{item.label}</span>
            {
              //item.notification &&
              <span className="absolute top-1 right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary/80"></span>
              </span>
            }
          </Link>
        ))}

        {/* tour starten mit hilfe button im menu */}
        <button
          onClick={startTour}
          className="flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary"
          aria-label={t.labelhelp || "Hilfe"}
        >
          <HelpCircle className="h-6 w-6" />
          <span className="text-xs font-medium">{t.labelhelp || "Hilfe"}</span>
        </button>

        <CourseSwitcher className="px-3 py-1.5" onSelect={handleCourseSwitch} />

        {/*profile settings */}
        <Link
          key="/profile/edit"
          href="/profile/edit"
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary",
            pathname === "/profile/edit" && "text-primary"
          )}
        >
          <Settings className="h-6 w-6" />
          <span className="text-xs font-medium">{t.labelprofilesettings}</span>
          {
            <span className="absolute top-1 right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary/80"></span>
            </span>
          }
        </Link>
      </div>
    </nav>
  );
}
