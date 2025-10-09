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
import { cn } from '../../utils/utils';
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

  const navItems = [
    { href: '/', icon: Home, label: 'Home' },
    //{ href: '/survey',  icon: ListTodoIcon,  label: 'Aufgaben',  notification: hasNewTask, onClick: handleAufgabenClick,    },
    // { href: '/input_qr', icon: ScanQrCodeIcon, label: 'Code Eingabe' }, QR Code später hinzufügen!
    { href: '/tasks', icon: ClipboardList, label: 'offene Fragen' },
    { href: '/self_assessment/sheet/3', icon: ClockPlusIcon, label: 'Lernzeit' }, //Lernzeit ToDo
    { href: '/self_assessment', icon: LayoutDashboard, label: 'Analysen' },
  ];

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
