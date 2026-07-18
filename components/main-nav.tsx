"use client";

import Link from "next/link";
import { ClipboardList, Home, LayoutDashboard, ClockPlusIcon, Settings, Target } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "../utils/utils";
import { useEffect } from "react";
import { useTranslation } from "../hooks/useTranslation";
import { useCourse } from "../contexts/CourseContext";
import CourseSwitcher from "./CourseSwitcher";

export function MainNav() {
  const { t } = useTranslation();
  const pathname = usePathname();

  // dark mode aus db lesen und anwenden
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
      } catch (err) {
        console.error("Benutzereinstellungen konnten nicht geladen werden:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { courses, selectedRole } = useCourse();
  const isTutor = selectedRole === "tutor" || selectedRole === "prof";
  const router = useRouter();

  const handleCourseSwitch = (courseId: number) => {
    const next = courses.find((c) => c.id === courseId);
    const nextIsTutor = next?.role === "tutor" || next?.role === "prof";
    // Rollenwechsel (Student <-> Tutor): zurück zur Startseite, da sich die
    // verfügbaren Seiten je nach Rolle unterscheiden (z.B. gibt es die Lernzeit-
    // Seite nur für Studierende).
    if (nextIsTutor !== isTutor) {
      router.push("/");
      return;
    }
    // Gleiche Rolle, aber die kursgebundene Lernzeit-Seite ist an ein konkretes
    // Blatt gebunden: auf das erste Blatt des neuen Kurses umleiten, damit
    // angezeigter Inhalt und aktiver Kurs zusammenpassen.
    if (pathname?.startsWith("/self_assessment/sheet")) {
      router.push("/self_assessment/sheet");
    }
  };

  // 3. Definition der Listen (wie in deinem Entwurf)
  const studentItems = [
    { href: "/", icon: Home, label: t.labelhome },
    { href: "/tasks", icon: ClipboardList, label: t.labelquestions },
    { href: "/self_assessment/sheet", icon: ClockPlusIcon, label: t.labellearningTime },
    { href: "/self_assessment", icon: LayoutDashboard, label: t.labelanalysis },
    { href: "/self_assessment/milestones", icon: Target, label: t.labelmilestones },
  ];

  const tutorItems = [
    { href: "/", icon: Home, label: t.labelhomeTutor },
    { href: "/tutor", icon: Settings, label: t.labelresultsTutor },
  ];

  // Auswahl der Items basierend auf der Rolle im gewählten Kurs
  const navItems = isTutor ? tutorItems : studentItems;

  return (
    <nav className="fixed top-0 left-0 z-50 w-full border-t bg-white shadow-t-lg">
      <div className="main-nav-pages flex h-16 items-center justify-around">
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

        <CourseSwitcher className="px-3 py-1.5" onSelect={handleCourseSwitch} />

        {/*profile settings */}
        <Link
          key="/profile/edit"
          href="/profile/edit"
          className={cn(
            "profile-nav-link relative flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary",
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
