"use client";

import React, { useState } from "react";
import { X, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import { useTranslation } from "../hooks/useTranslation";

interface DeletionReasonDialogProps {
  onClose: () => void;
  onSubmitted: () => void;
  onError: (message: string) => void;
}

// hardcoded auswahlmöglichkeiten in liste
const REASON_KEYS = ["privacy", "no_longer_participating", "not_useful", "other_applications", "technical_problems", "time"] as const;

type ReasonKey = (typeof REASON_KEYS)[number];

// popup zur Angabe von Gründen zur Datenlöschungsanfrage (liste + freitext option)
export function DeletionReasonDialog({ onClose, onSubmitted, onError }: DeletionReasonDialogProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<ReasonKey[]>([]);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const reasonLabels: Record<ReasonKey, string> = {
    privacy: t.deletionReasonPrivacy,
    no_longer_participating: t.deletionReasonNoLongerParticipating,
    not_useful: t.deletionReasonNotUseful,
    other_applications: t.deletionReasonOtherApplications,
    technical_problems: t.deletionReasonTechnicalProblems,
    time: t.deletionReasonTime,
  };

  const toggle = (key: ReasonKey) => {
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const submit = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/paola/api/user/request_deletion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reasons: selected, comment: comment.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        onSubmitted();
        onClose();
      } else {
        onError(data.error || t.profileEditDeletionError);
      }
    } catch (e) {
      console.error("Fehler beim Senden der Löschungsanfrage:", e);
      onError(t.profileEditDeletionError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-red-700 px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <Trash2 size={20} />
            <span className="text-lg font-semibold">{t.deletionReasonTitle}</span>
          </div>
          <X size={22} className="cursor-pointer transition-opacity hover:opacity-70" onClick={onClose} />
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
          <p className="text-sm text-gray-600">{t.deletionReasonDesc}</p>

          <div className="flex flex-col gap-2">
            {REASON_KEYS.map((key) => (
              <label key={key} className="flex items-start gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={selected.includes(key)}
                  onChange={() => toggle(key)}
                  className="mt-0.5 shrink-0 rounded border-gray-300"
                  style={{ width: "1.1rem", height: "1.1rem", accentColor: "#b91c1c" }}
                />
                <span>{reasonLabels[key]}</span>
              </label>
            ))}
          </div>

          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            {t.deletionReasonCommentLabel}
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder={t.deletionReasonCommentPlaceholder}
              className="resize-none rounded-md border border-gray-300 p-2 text-sm font-normal"
            />
          </label>

          <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {t.deletionReasonWarning}
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
            {t.cancelShort}
          </Button>
          <Button
            type="button"
            onClick={submit}
            disabled={busy}
            style={{ backgroundColor: "#b91c1c", color: "#ffffff", border: "1px solid #b91c1c" }}
          >
            {busy ? t.profileEditDeletionBusy : t.deletionReasonSubmit}
          </Button>
        </div>
      </div>
    </div>
  );
}
