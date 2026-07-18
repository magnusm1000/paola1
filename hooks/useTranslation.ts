import { translations, Language } from "../utils/translations";

// Die App ist auf Englisch festgelegt (Studien-Deployment). Der Umschalter und
// die Sprachpräferenz wurden entfernt; hier wird die Sprache fest auf EN gesetzt.
export function useTranslation() {
  const lang: Language = "EN";
  const t = translations[lang];
  return { t, lang };
}
