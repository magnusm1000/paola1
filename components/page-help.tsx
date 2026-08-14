"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HelpCircle, X } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";
import { getPageHelp } from "../utils/pageHelp";

// Kleines Hilfe-Readme zur aktuellen Seite: Fragezeichen-Button unten rechts,
// der eine kurze Erklärung mit den wichtigsten Punkten der Seite öffnet.
// Die Texte kommen aus utils/pageHelp.ts bzw. utils/translations.ts.
export default function PageHelp() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Beim Seitenwechsel schließen, damit die Hilfe zur richtigen Seite passt
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Mit Escape schließen
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const help = getPageHelp(pathname);
  if (!help) return null;

  const title = t[help.titleKey] as string;
  const intro = t[help.introKey] as string;
  const bullets = help.bulletKeys.map((key) => t[key] as string).filter(Boolean);

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-lg border bg-white p-4 shadow-xl">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h2 className="text-base font-semibold text-gray-900">{title}</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.helpClose}
              className="rounded p-1 text-gray-500 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-2 text-sm text-gray-600">{intro}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
            {bullets.map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={t.helpButtonTooltip}
        aria-label={t.helpButtonTooltip}
        aria-expanded={open}
        className="fixed bottom-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border bg-white text-green-700 shadow-lg hover:bg-green-50"
      >
        <HelpCircle className="h-6 w-6" />
      </button>
    </>
  );
}
