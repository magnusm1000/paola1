import { useState, useEffect } from 'react';
import { translations, Language } from '../utils/translations';

export function useTranslation() {
  const [lang, setLang] = useState<Language>('DE');

  useEffect(() => {
    const savedLang = localStorage.getItem('appLang') as Language;
    if (savedLang) setLang(savedLang);
  }, []);

  // Hilfsfunktion zum Übersetzen
  const t = translations[lang];

  return { t, lang };
}