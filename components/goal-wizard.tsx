"use client";

// popup mit fragen, woraus ein goal inkl. milestones erstellt wird

import React, { useState } from "react";
import { HelpCircle, X, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTranslation } from "../hooks/useTranslation";
import { normalizeTag, pickTagColor } from "../utils/tags";

type CreatedMilestone = {
  id: number;
  goal_id: number;
  title: string;
  position?: number;
  completed_at?: string | null;
  created_at?: string;
};

type CreatedGoal = {
  id: number;
  title: string;
  description: string;
  tag?: string | null;
  tag_color?: string | null;
  position?: number;
  due_date?: string | null;
  created_at?: string;
  milestones: CreatedMilestone[];
};

export function GoalWizard({
  onClose,
  onCreated,
  existingGoals,
}: {
  onClose: () => void;
  onCreated: (goal: CreatedGoal) => void;
  // Für die Tag-Farbe: gleicher Tag wie ein vorhandenes Ziel = gleiche Farbe
  existingGoals: { tag?: string | null; tag_color?: string | null }[];
}) {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [tag, setTag] = useState("");
  // Ein Meilenstein pro Zeile
  const [steps, setSteps] = useState("");

  const questions = [
    { label: t.goalWizardQ1, hint: t.goalWizardQ1Hint },
    { label: t.goalWizardQ2, hint: t.goalWizardQ2Hint },
    { label: t.goalWizardQ3, hint: t.goalWizardQ3Hint },
    { label: t.goalWizardQ4, hint: t.goalWizardQ4Hint },
    { label: t.goalWizardQ5, hint: t.goalWizardQ5Hint },
  ];
  const isLast = step === questions.length - 1;
  // Nur der Titel ist Pflicht
  const canContinue = step !== 0 || title.trim().length > 0;

  const create = async () => {
    const milestoneTitles = steps
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    setBusy(true);
    try {
      const normalizedTag = normalizeTag(tag);
      const tagColor = normalizedTag ? pickTagColor(normalizedTag, existingGoals) : null;
      const res = await fetch("/paola/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          tag: normalizedTag || null,
          tag_color: tagColor,
        }),
      });
      if (!res.ok) return;
      const goal: CreatedGoal = await res.json();

      if (dueDate) {
        await fetch("/paola/api/goals", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: goal.id,
            title: title.trim(),
            description: description.trim(),
            due_date: dueDate,
            tag: normalizedTag || null,
            tag_color: tagColor,
          }),
        });
        goal.due_date = dueDate;
      }

      const created: CreatedMilestone[] = [];
      for (const msTitle of milestoneTitles) {
        const msRes = await fetch("/paola/api/goal-milestones", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ goal_id: goal.id, title: msTitle }),
        });
        if (msRes.ok) created.push(await msRes.json());
      }

      onCreated({ ...goal, milestones: created });
      onClose();
    } catch (e) {
      console.error("Fehler beim Erstellen des Ziels über den Assistenten:", e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-green-700 px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <HelpCircle size={24} />
            <span className="text-lg font-semibold">{t.goalWizardTitle}</span>
          </div>
          <X size={24} className="cursor-pointer transition-opacity hover:opacity-70" onClick={onClose} />
        </div>

        {/* Inhalt: eine Frage pro Schritt */}
        <div className="flex flex-col gap-3 overflow-y-auto px-6 py-5">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {t.goalWizardStep.replace(/\{current\}/g, String(step + 1)).replace(/\{total\}/g, String(questions.length))}
          </p>
          <p className="text-base font-semibold text-gray-800">{questions[step].label}</p>
          <p className="text-sm text-gray-500">{questions[step].hint}</p>

          {step === 0 && (
            <Input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.goalTitlePlaceholder}
              onKeyDown={(e) => {
                if (e.key === "Enter" && canContinue) setStep(1);
              }}
            />
          )}
          {step === 1 && (
            <textarea
              autoFocus
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.goalDescPlaceholder}
              rows={3}
              className="w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm text-gray-800 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          )}
          {step === 2 && (
            <input
              autoFocus
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label={t.goalDueDate}
              className="h-9 w-fit rounded-md border border-input bg-transparent px-3 text-sm text-gray-800 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          )}
          {step === 3 && (
            <Input
              autoFocus
              value={tag}
              onChange={(e) => setTag(e.target.value.toLowerCase())}
              placeholder={t.goalTagPlaceholder}
              onKeyDown={(e) => {
                if (e.key === "Enter") setStep(4);
              }}
            />
          )}
          {step === 4 && (
            <textarea
              autoFocus
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder={t.goalWizardStepsPlaceholder}
              rows={6}
              className="w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm text-gray-800 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-2 border-t border-gray-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)} disabled={step === 0 || busy}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            {t.goalWizardBack}
          </Button>
          {isLast ? (
            <Button type="button" onClick={create} disabled={busy || !title.trim()}>
              <Check className="mr-1 h-4 w-4" />
              {busy ? t.goalWizardCreating : t.goalWizardCreate}
            </Button>
          ) : (
            <Button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canContinue || busy}>
              {t.goalWizardNext}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
