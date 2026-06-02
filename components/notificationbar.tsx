'use client';

import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';

// --- Typdefinition für die Daten vom Backend ---
type NotificationData = {
  isActive: boolean;
  text: string;
  bgColor: string;   // Hex-Code für Hintergrundfarbe (z.B. '#34D399')
  textColor: string; // Hex-Code für Textfarbe (z.B. '#10B981')
};
// Initialzustand für die Benachrichtigungsdaten
const initialNotificationData: NotificationData = {
    isActive: false,
    text: '',
    bgColor: '#FBBF24', // Fallback: Gelb
    textColor: '#1F2937', // Fallback: Dunkelgrau
};

export function NotifBar(): JSX.Element | null {
  const { t } = useTranslation();
  // Zustand für die Sichtbarkeit der Benachrichtigungsleiste
  const [isVisible, setIsVisible] = useState<boolean>(false);
  // Zustand für den eigentlichen Benachrichtigungstext (simuliert DB-Inhalt)
  const [notificationText, setNotificationText] = useState<string>('');

  useEffect(() => {
    // 1. Prüfe, ob die Leiste bereits geschlossen wurde (Persistenz)
    const notificationClosed = localStorage.getItem('notificationBarClosed');

    /* 2. Rufe (simulierte) Daten von der "Datenbank" ab
    // *In einer echten App würde hier ein fetch() zu Ihrer API erfolgen.*
    const dataFromDB = {
      isActive: true, // Soll die Benachrichtigung überhaupt angezeigt werden?
      text: '🔔 Neues Feature enthalten! Hinweise zu Aufgaben unter "Lernzeit" enthalten. Jetzt ausprobieren!',
    };

    if (dataFromDB.isActive && notificationClosed !== 'true') {
      setNotificationText(dataFromDB.text);
      setIsVisible(true);
    }
  }, []);*/
      const fetchNotification = async () => {
      try {
        // ANGEPASSTER API-AUFRUF: Hier müssen Sie den korrekten Pfad zu Ihrem Backend einfügen!
        const response = await fetch(`/paola/api/notification`);

        if (!response.ok) {
            // keine notification wenn endpoint nicht erreichbar (401)
            // workaround um rendern der Seite für unberechtigte Nutzer zu verhindern
            setIsVisible(false);
            return;
        }

        const data: NotificationData = await response.json();
        console.log("Geladene Benachrichtigungsdaten:", data.text);
        // Prüft, ob die Benachrichtigung aktiv ist UND ob der Benutzer sie noch nicht geschlossen hat
        if (data.isActive && notificationClosed !== 'true') {
          setNotificationText(data.text);
          setIsVisible(true);
        }

      } catch (error) {
        console.error("Fehler beim Laden der Benachrichtigung:", error);
        // Bei Fehler: Keine Benachrichtigung anzeigen
        setIsVisible(false);
      }
    };
    
    fetchNotification();
    // Abhängigkeiten: Leere Array, damit der Effekt nur einmal beim Mounten ausgeführt wird
  }, []);

  const handleClose = (): void => {
    // Setzt den Zustand auf unsichtbar
    setIsVisible(false);
    // Speichert im lokalen Speicher, dass die Leiste geschlossen wurde
    localStorage.setItem('notificationBarClosed', 'true');
  };

  // Wenn nicht sichtbar, render nichts
  if (!isVisible || !notificationText) {
    return null;
  }

  // --- Rendern der fixierten Benachrichtigungsleiste ---
  return (
    <div 
      // Positionierung: Fixiert, direkt unter der Navbar (top-16), volle Breite, z-index 40
      className={'w-full max-w-5xl mx-auto'}
        //`fixed ${NAVBAR_HEIGHT_TAILWIND} left-0 w-full p-3 bg-yellow-400 text-gray-800 z-40 transition-transform duration-300 ease-out`}
      // Optional: Ein Schatten für bessere Abhebung
      style={{ boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} 
    >
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Benachrichtigungstext aus der Datenbank */}
        <p className="text-sm font-medium pr-4">{notificationText}</p>
        
        {/* Schließen-Button mit X-Icon */}
        <button 
          onClick={handleClose} 
          className="text-gray-800 hover:text-gray-900 flex-shrink-0"
          aria-label={t.notificationClose}
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
