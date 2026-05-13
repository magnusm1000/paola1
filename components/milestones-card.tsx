'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useTranslation } from '../hooks/useTranslation';

type Milestone = {
  id: number;
  title: string;
  description: string;
  created_at?: string;
};

export function MilestonesCard() {
  const { t } = useTranslation();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const saveTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/paola/api/milestones');
        if (!res.ok) {
          setMilestones([]);
          return;
        }
        const data = await res.json();
        setMilestones(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('Fehler beim Laden der Milestones:', e);
        setMilestones([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const addMilestone = async () => {
    try {
      const res = await fetch('/paola/api/milestones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: '', description: '' }),
      });
      if (!res.ok) return;
      const newMilestone: Milestone = await res.json();
      setMilestones((prev) => [...prev, newMilestone]);
    } catch (e) {
      console.error('Fehler beim Erstellen des Milestones:', e);
    }
  };

  const scheduleSave = (m: Milestone) => {
    if (saveTimers.current[m.id]) clearTimeout(saveTimers.current[m.id]);
    saveTimers.current[m.id] = setTimeout(async () => {
      try {
        await fetch('/paola/api/milestones', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: m.id, title: m.title, description: m.description }),
        });
      } catch (e) {
        console.error('Fehler beim Speichern des Milestones:', e);
      }
    }, 500);
  };

  const updateMilestone = (id: number, field: 'title' | 'description', value: string) => {
    setMilestones((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, [field]: value } : m));
      const updated = next.find((m) => m.id === id);
      if (updated) scheduleSave(updated);
      return next;
    });
  };

  const removeMilestone = async (id: number) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    try {
      await fetch('/paola/api/milestones', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch (e) {
      console.error('Fehler beim Löschen des Milestones:', e);
    }
  };

  return (
    <Card className="my-4">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="text-2xl">{t.milestonesTitle}</CardTitle>
          <CardDescription>{t.milestonesDesc}</CardDescription>
        </div>
        <Button
          type="button"
          size="icon"
          onClick={addMilestone}
          aria-label={t.milestoneAdd}
          title={t.milestoneAdd}
        >
          <Plus />
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-gray-500 italic">{t.loadingDashboard}</p>
        ) : milestones.length === 0 ? (
          <p className="text-sm text-gray-500 italic">{t.milestonesEmpty}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="border rounded-lg p-3 bg-white shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-start gap-2">
                  <Input
                    value={m.title}
                    onChange={(e) => updateMilestone(m.id, 'title', e.target.value)}
                    placeholder={t.milestoneTitlePlaceholder}
                    className="font-semibold"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeMilestone(m.id)}
                    aria-label={t.milestoneDelete}
                    title={t.milestoneDelete}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <textarea
                  value={m.description}
                  onChange={(e) => updateMilestone(m.id, 'description', e.target.value)}
                  placeholder={t.milestoneDescPlaceholder}
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
