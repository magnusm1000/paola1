import { Mood } from "../types/db";
import { translations } from "./translations";

// Index 0 = best ... 4 = worst
export const MOODS: Mood[] = [
  { name: "perfect", color: "teal", meaning: "Very good / all clear" },
  { name: "good", color: "green", meaning: "Good" },
  { name: "okay", color: "yellow", meaning: "Satisfactory / some challenges" },
  { name: "bad", color: "amber", meaning: "Sufficient / most of it done" },
  { name: "terrible", color: "red", meaning: "Failed / most of it not done" },
];

// Bereits gespeicherte (deutsche bzw. ältere) Werte weiterhin zuordnen
const LEGACY_NAMES: Record<string, number> = {
  perfekt: 0,
  gut: 1,
  normal: 2,
  schlecht: 3,
  miserabel: 4,
  satisfactory: 2,
  sufficient: 3,
  failed: 4,
};

export function moodIndex(name?: string): number {
  if (!name) return 2; // Default: neutral
  const i = MOODS.findIndex((m) => m.name === name);
  if (i >= 0) return i;
  return LEGACY_NAMES[name] ?? 2;
}

export function moodLabel(t: (typeof translations)["EN"], name?: string): string {
  return [t.moodLabelPerfect, t.moodLabelGood, t.moodLabelNeutral, t.moodLabelBad, t.moodLabelTerrible][
    moodIndex(name)
  ];
}
