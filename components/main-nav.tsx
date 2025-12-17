'use client';

import Link from 'next/link';
import {
  ClipboardList,
  Home,
  LayoutDashboard,
  ClockPlusIcon,
  ListTodoIcon,
  PlusCircle,
  ScanQrCodeIcon,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '../utils/utils';
import { useEffect, useState } from 'react';

export function MainNav() {
  const pathname = usePathname();
  const [hasNewTask, setHasNewTask] = useState(false);

  useEffect(() => {
    // This effect should only run once on mount.
    // So we check a flag in localStorage.
    const tasksVisited = localStorage.getItem('tasksVisited');
    if (tasksVisited !== 'true') {
      setHasNewTask(true);
    }
  }, []);

  const handleAufgabenClick = () => {
    if (hasNewTask) {
      localStorage.setItem('tasksVisited', 'true');
      setHasNewTask(false);
    }
  };

// 1. State für den Tutor-Status
  const [isTutor, setIsTutor] = useState<boolean | null>(null);

  // 2. API beim Laden aufrufen
  useEffect(() => {
    const checkTutorStatus = async () => {
      try {
        const res = await fetch('/paola/api/user/isTutor');
        const data = await res.json();
        // Setze den Status (true oder false)
        setIsTutor(!!data.isTutor);
      } catch (error) {
        console.error("Fehler beim Tutor-Check:", error);
        setIsTutor(false); // Fallback auf Student bei Fehler
      }
    };

    checkTutorStatus();
  }, []);

  // 3. Definition der Listen (wie in deinem Entwurf)
  const studentItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/tasks', icon: ClipboardList, label: 'offene Fragen' },
    { href: '/self_assessment/sheet/1', icon: ClockPlusIcon, label: 'Lernzeit' },
    { href: '/self_assessment', icon: LayoutDashboard, label: 'Analysen' },
  ];

  const tutorItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/tasks', icon: ClipboardList, label: 'Vorschläge zur Überarbeitung' },
    { href: '/tutor', icon: LayoutDashboard, label: 'Ergebnisse' },
  ];

  // 4. Auswahl der Items basierend auf dem State
  // Solange isTutor null ist, lädt die App noch
  const navItems = isTutor === true ? tutorItems : studentItems;

  return (
    <nav className="fixed top-0 left-0 z-50 w-full border-t bg-white shadow-t-lg">
      <div className="flex h-16 items-center justify-around">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            // onClick={item.onClick}
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary',
              pathname === item.href && 'text-primary'
            )}
          >
            <item.icon className="h-6 w-6" />
            <span className="text-xs font-medium">{item.label}</span>
            {//item.notification && 
              (
                <span className="absolute top-1 right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-primary/80"></span>
                </span>
              )}
          </Link>
        ))}
      </div>
    </nav>
  );
}
