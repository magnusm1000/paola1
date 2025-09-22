
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import { Switch } from '../../components/ui/switch';
import { useToast } from '../../../hooks/use-toast';
import { User } from '../../../types/db';

export default function EditProfilePage() {
  const [name, setName] = useState('');
  const [gateConnected, setGateConnected] = useState(true);
  const [dataShared, setDataShared] = useState(true);
  const [showGamification, setShowGamification] = useState(true);
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);

  // SELECT    JSON_VALUE(preferences,'$.gamification') AS savedGamificationState FROM     user WHERE     id=0;
  
  useEffect(() => {
    const savedName = localStorage.getItem('userName');
    if (savedName) {
      setName(savedName);
    } else {
      setName('Max Mustermann');
    }
  }, []);

  useEffect(() => {
    const sso_id = localStorage.getItem('sso_id');
    if (sso_id) {
      fetch(`/api/user/get?sso_id=${sso_id}`)
        .then((res) => res.json())
        .then((data) => {
          setUser(data.user);
          if (data.user && data.user.preferences) {
            try {
              const preferences = JSON.parse(data.user.preferences as unknown as string);
              setShowGamification(preferences.gamification === 1);
            } catch (e) {
                console.error("Failed to parse preferences", e)
            }
          }
        });
    }
  }, []);

  const handleGamificationChange = (checked: boolean) => {
    setShowGamification(checked);
    if (user) {
        let preferences = {gamification: 0};
        try {
            if (user.preferences) {
                preferences = JSON.parse(user.preferences as unknown as string)
            }
        } catch(e) {
            console.error("Failed to parse preferences", e)
        }

        preferences.gamification = checked ? 1 : 0;

        fetch(`/api/user/update`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({
            ...user,
            preferences: JSON.stringify(preferences),
            }),
        });
    }
  };
  const handleSave = () => {
    localStorage.setItem('userName', name);
    toast({
      title: 'Gespeichert!',
      description: 'Ihre Änderungen wurden erfolgreich gespeichert.',
      duration: 3000,
    });
  };

  return (
    <div className="container flex-col">
       <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Profil bearbeiten</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-lg gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Persönliche Informationen</CardTitle>
              <CardDescription>Aktualisieren Sie Ihre Kontoinformationen.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </CardContent>
          </Card>
          <div className="h-4"></div>
           <Card>
            <CardHeader>
              <CardTitle>Einstellungen</CardTitle>
                <CardDescription>Passen Sie Ihre App-Einstellungen an.</CardDescription>
            </CardHeader>
            <div className="h-4"></div>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <Label htmlFor="gate-connection" className="flex flex-col space-y-1">
                  <span>Anbindung an GATE</span>
                   <span className="text-xs font-normal text-muted-foreground">
                    Verbinden Sie Ihr Konto mit dem GATE-System.
                  </span>
                </Label>
                <Switch
                  id="gate-connection"
                  checked={gateConnected}
                  onCheckedChange={setGateConnected}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="data-sharing" className="flex flex-col space-y-1">
                  <span>Datenfreigabe für Lehrende</span>
                   <span className="text-xs font-normal text-muted-foreground">
                    Erlauben Sie Lehrenden, Ihre Fortschrittsdaten einzusehen.
                  </span>
                </Label>
                <Switch id="data-sharing" checked={dataShared} onCheckedChange={setDataShared} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="gamification" className="flex flex-col space-y-1">
                  <span>Gamifikation-Elemente einblenden</span>
                   <span className="text-xs font-normal text-muted-foreground">
                    Zeigen oder verbergen Sie Badges und Meilensteine.
                  </span>
                </Label>
                <Switch
                  id="gamification"
                  checked={showGamification}
                  onCheckedChange={handleGamificationChange}
                />
              </div>
            </CardContent>
          </Card>
          <Button onClick={handleSave}>Änderungen speichern</Button>
        </div>
      </main>
    </div>
  );
}
