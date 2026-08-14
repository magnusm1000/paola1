import { translations } from "./translations";

// Kurze "Hilfe-Readmes" pro Seite. Der Inhalt liegt in den Übersetzungen
// (utils/translations.ts), hier steht nur die Zuordnung Route -> Textbausteine.
// Angezeigt wird das Ganze über components/page-help.tsx (Fragezeichen-Button).
type Texts = (typeof translations)["EN"];

export interface PageHelp {
  titleKey: keyof Texts;
  introKey: keyof Texts;
  bulletKeys: (keyof Texts)[];
}

// Reihenfolge zählt: die erste passende Route gewinnt, daher spezielle Pfade
// (z.B. /self_assessment/goals) vor allgemeinen (/self_assessment).
const HELP_BY_ROUTE: { prefix: string; help: PageHelp }[] = [
  {
    prefix: "/tasks",
    help: {
      titleKey: "helpTasksTitle",
      introKey: "helpTasksIntro",
      bulletKeys: ["helpTasksBullet1", "helpTasksBullet2", "helpTasksBullet3", "helpTasksBullet4"],
    },
  },
  {
    prefix: "/self_assessment/sheet",
    help: {
      titleKey: "helpSheetTitle",
      introKey: "helpSheetIntro",
      bulletKeys: ["helpSheetBullet1", "helpSheetBullet2", "helpSheetBullet3", "helpSheetBullet4"],
    },
  },
  {
    prefix: "/self_assessment/goals",
    help: {
      titleKey: "helpGoalsTitle",
      introKey: "helpGoalsIntro",
      bulletKeys: ["helpGoalsBullet1", "helpGoalsBullet2", "helpGoalsBullet3"],
    },
  },
  {
    prefix: "/self_assessment",
    help: {
      titleKey: "helpAnalysisTitle",
      introKey: "helpAnalysisIntro",
      bulletKeys: ["helpAnalysisBullet1", "helpAnalysisBullet2", "helpAnalysisBullet3"],
    },
  },
  {
    prefix: "/profile",
    help: {
      titleKey: "helpProfileTitle",
      introKey: "helpProfileIntro",
      bulletKeys: ["helpProfileBullet1", "helpProfileBullet2", "helpProfileBullet3", "helpProfileBullet4"],
    },
  },
  {
    prefix: "/survey",
    help: {
      titleKey: "helpSurveyTitle",
      introKey: "helpSurveyIntro",
      bulletKeys: ["helpSurveyBullet1", "helpSurveyBullet2"],
    },
  },
  {
    prefix: "/",
    help: {
      titleKey: "helpHomeTitle",
      introKey: "helpHomeIntro",
      bulletKeys: ["helpHomeBullet1", "helpHomeBullet2", "helpHomeBullet3", "helpHomeBullet4"],
    },
  },
];

export function getPageHelp(pathname: string | null | undefined): PageHelp | null {
  if (!pathname) return null;
  const match = HELP_BY_ROUTE.find(
    ({ prefix }) => pathname === prefix || (prefix !== "/" && pathname.startsWith(prefix))
  );
  return match ? match.help : null;
}
