"use client";

import React, { useEffect, useState } from "react";
import { Minus, Plus, Check, CheckCheck, X, Loader2, Laugh, Smile, Meh, Frown, Angry } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";
import { Mood } from "../types/db";
import { MOODS as moods, moodIndex } from "../utils/moods";

const moodIcons = [Laugh, Smile, Meh, Frown, Angry];

interface InlineMoodControlProps {
  currentMood?: Mood;
  onSave: (mood: Mood) => Promise<boolean | void> | boolean | void;
}

export function InlineMoodControl({ currentMood, onSave }: InlineMoodControlProps) {
  const { t } = useTranslation();
  const savedIndex = moodIndex(currentMood?.name);
  const [index, setIndex] = useState(savedIndex);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<"idle" | "success" | "error">("idle");

  // wenn mood durch refetch geändert, lokalen wert angleichen
  useEffect(() => {
    setIndex(savedIndex);
  }, [savedIndex]);

  const Icon = moodIcons[index];
  const hasMood = !!currentMood;
  // speicherbar, wenn der Wert geändert wurde oder noch kein Mood existiert
  const dirty = index !== savedIndex || !hasMood;

  const stop = (e: React.MouseEvent) => e.stopPropagation();
  const decrease = (e: React.MouseEvent) => {
    stop(e);
    setIndex((i) => Math.min(moods.length - 1, i + 1));
  };
  const increase = (e: React.MouseEvent) => {
    stop(e);
    setIndex((i) => Math.max(0, i - 1));
  };
  const save = async (e: React.MouseEvent) => {
    stop(e);
    if (!dirty || saving) return;
    setSaving(true);
    setFeedback("idle");
    try {
      const ok = await onSave(moods[index]);
      setFeedback(ok === false ? "error" : "success");
    } catch {
      setFeedback("error");
    } finally {
      setSaving(false);
      // Feedback nach kurzer Zeit zurücksetzen
      setTimeout(() => setFeedback("idle"), 1800);
    }
  };

  return (
    <div className="flex items-center gap-1" onClick={stop}>
      {/* Minus = schlechter (hoher index) */}
      <button
        type="button"
        onClick={decrease}
        disabled={index >= moods.length - 1}
        title={t.moodDecrease}
        className={
          index >= moods.length - 1
            ? "text-gray-300 cursor-not-allowed"
            : "text-gray-600 hover:text-gray-900 cursor-pointer"
        }
      >
        <Minus size={18} />
      </button>

      {/* grün wenn gespeichert */}
      <span className="inline-flex" title={t.tooltipCurrentAssessment} aria-label={t.tooltipCurrentAssessment}>
        <Icon size={28} color={hasMood && !dirty ? "#16a34a" : "#9ca3af"} />
      </span>

      {/* Plus = besser (kleines index) */}
      <button
        type="button"
        onClick={increase}
        disabled={index <= 0}
        title={t.moodIncrease}
        className={index <= 0 ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:text-gray-900 cursor-pointer"}
      >
        <Plus size={18} />
      </button>

      {/* Check = speichern (mit spinner) */}
      <button
        type="button"
        onClick={save}
        disabled={saving || (!dirty && feedback === "idle")}
        title={feedback === "success" ? t.moodSavedSuccess : feedback === "error" ? t.moodSaveError : t.save}
        className={`ml-1 transition-all ${
          saving
            ? "text-green-600"
            : feedback === "success"
              ? "text-green-600 scale-125"
              : feedback === "error"
                ? "text-red-600 scale-125"
                : !dirty
                  ? "text-gray-300 cursor-not-allowed"
                  : "text-green-600 hover:text-green-800 cursor-pointer"
        }`}
      >
        {saving ? (
          <Loader2 size={18} className="animate-spin" />
        ) : feedback === "success" ? (
          <CheckCheck size={18} />
        ) : feedback === "error" ? (
          <X size={18} />
        ) : (
          <Check size={18} />
        )}
      </button>
    </div>
  );
}

export default InlineMoodControl;
