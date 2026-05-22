'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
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

type SaveState = 'idle' | 'dirty' | 'saving' | 'saved';

export function MilestonesCard() {
  const { t } = useTranslation();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});
  const [loading, setLoading] = useState(true);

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
      setSaveStates((prev) => ({ ...prev, [newMilestone.id]: 'idle' }));
    } catch (e) {
      console.error('Fehler beim Erstellen des Milestones:', e);
    }
  };

  const updateMilestone = (id: number, field: 'title' | 'description', value: string) => {
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
    setSaveStates((prev) => ({ ...prev, [id]: 'dirty' }));
  };

  const saveMilestone = async (m: Milestone) => {
    setSaveStates((prev) => ({ ...prev, [m.id]: 'saving' }));
    try {
      const res = await fetch('/paola/api/milestones', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: m.id, title: m.title, description: m.description }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSaveStates((prev) => ({ ...prev, [m.id]: 'saved' }));
    } catch (e) {
      console.error('Fehler beim Speichern des Milestones:', e);
      setSaveStates((prev) => ({ ...prev, [m.id]: 'dirty' }));
    }
  };

  const removeMilestone = async (id: number) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    setSaveStates((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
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

  const saveLabel = (state: SaveState) => {
    if (state === 'saving') return t.milestoneSaving;
    if (state === 'saved') return t.milestoneSaved;
    return t.milestoneSave;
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
            {milestones.map((m) => {
              const state = saveStates[m.id] ?? 'idle';
              const canSave = state === 'dirty';
              return (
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
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      variant={canSave ? 'default' : 'outline'}
                      onClick={() => saveMilestone(m)}
                      disabled={!canSave}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      {saveLabel(state)}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
