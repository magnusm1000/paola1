'use client';

import React, { useState, useEffect } from 'react';
import { BadgeCard } from '../components/app/badge-card';
import { SurveyList } from '../components/app/survey-list';
import { Button } from '../components/ui/button';
import { User } from 'lucide-react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/card';

export default function Home() {
  const [showGamification, setShowGamification] = useState(true);
  const [name, setName] = useState('Max');

  useEffect(() => {
    const savedGamificationState = localStorage.getItem('showGamification');
    if (savedGamificationState !== null) {
      setShowGamification(JSON.parse(savedGamificationState));
    }
    const savedName = localStorage.getItem('userName');
    if (savedName) {
      setName(savedName);
    }
  }, []);

  return (
    <div className="flex w-full flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Dashboard</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/profile/edit">
            <User className="mr-2 h-4 w-4" />
            Profil bearbeiten
          </Link>
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-4xl gap-6">
          {showGamification ? (
            <BadgeCard name={name} />
          ) : (
            <Card className="w-full shadow-sm">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Willkommen zurück, {name}!</CardTitle>
                </CardHeader>
            </Card>
          )}
          <SurveyList />
        </div>
      </main>
    </div>
  );
}
