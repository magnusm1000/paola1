# PAoLA

## Name

PaoLA - Personal analytics for offline (and online) Learning Activities

## Beschreibung

Paola ist ein Prototyp zur Erfassung von Daten aus dem traditiollen und Selbstlern-Kontext.
Es basiert auf dem SEAS Self Assessment Projekt, die Bachelorarbeit von [Simeon Weigel](sj4jc.com). Dies hier ist die Developer Version, die nur zur lokalen Überarbeitung erstellt wurde.
Neue Feautures sollten in das Produktiv System übeführt werden in GITHUB.

## Einrichtung/Dependencies

NodeJS benötigt (https://nodejs.org/en/) Prüfen über ´node -v´ und ´npm -v´ in Kommandozeile (nicht Terminal VS Code) -- (Chocolatery hier auch anklicken)

weiteres:
npm install lucide-react
@radix-ui/react-slot
class-variance-authority
@radix-ui/react-accordion
--save-dev @types/recharts
@radix-ui/react-tooltip
@radix-ui/react-toast
@radix-ui/react-tabs
@radix-ui/react-switch
@radix-ui/react-menubar

npm install @radix-ui/react-switch
npm install tailwind-merge clsx
npm install tailwindcss-animate @tailwindcss/forms
npm install @radix-ui/react-dialog @radix-ui/react-separator @radix-ui/react-select @radix-ui/react-scroll-area @radix-ui/react-radio-group @radix-ui/react-progress @radix-ui/react-popover @radix-ui/react-label @radix-ui/react-label @radix-ui/react-dropdown-menu @radix-ui/react-dialog @radix-ui/react-checkbox
npm install survey-core survey-react-ui
npm install tailwindcss postcss autoprefixer
npx tailwindcss init -p

Kalender importieren
npm install react-calendar

Login Seite auth Dependency
npm install jose

Datenbank einrichten
Das geht z.B. über HeidiSQL und dann bestehende database mit Datensatz (oder nur structure) importieren ggf. Neue Datenstruktur erstellen und neu verbinden

Joyride installieren:
npm i react-joyride

## Installation

You can start the frontend for development with `npm run dev` (after `npm install`) but it should be deployed using the provided dockerfile.

Compile Styles with `npx tailwindcss -i ./styles/input.css -o ./styles/output.css --watch`

# Update Data (Docker) - nicht für DEV modus relevant

->Push a fresh docker image with `docker build -t sj4jc/seas:version --push .`
->Or alternatively `docker buildx build --platform linux/amd64 -t sj4jc/seas:latest --push .`

->connect to the production server with ssh `ssh -p 12345 user@hostname.tld -i ~/.ssh/privateKeyFile`

## Development guidelines

- Avoid hardcoded Text on pages, rather use the translations.tsx file to provide translations of the text in german and english, then use the translations hook as used on other pages in order to integrate the text on the given page
- The linting and formatting script must be run with `npm run format`, which will check and write formatting changes. This is checked in gitlab, so run this before pushing.
  - if you wish to check if the formatting is correct without the script writing anything, run `npm run format:check`
- The file `.env.example` contains an example config for the dev db. Follow the instructions in the file and copy the file to `.env` (not git tracked) so the variables can be used by your environment

## Usage

Track your learning proceess with our timer and discover other features as you go.

## Support

Ask [Armin Egetenmeier](mailto:armin.egetenmeier@ifi.lmu.de) for the paola Updates.
Send an [email to Simeon](mailto:simeon@sj4jc.de) if questions arise for the initial SEAS Tool.

### Roadmap - Key Aspects

- Keep it simple - einfache Umsetzung des Tools! Nicht das Tool überladen und die Features organische einbauen in Lehrveranstaltung!
  - Wie kommen die Nutzer leicht zur Eingabe der Daten? QR Code als einfacher Einstieg / Alternative Eingabe
  - Eingabe sollte nicht viel Zeit beanspruchen! (max 2-3 min)
  - Nach Eingabe sollte für USER ein FEEDBACK sichtbar werden
- Motivation zur Teilnahme
  - Eigenes Lernziel eingeben, an welches immer erinnert wird... passt das noch? Kann ich das noch erreichen? Passt der Prozess hierzu noch?
  - Gamifikation - "besser als mein altes selbst" / Peer Infos zu Aufgaben, Badges, Ranking(?)
  - Hinweise, Lösungen, Hilfestellungen (Wer stellt diese bereit? Welche Granularität?)
  - Peer Support möglich
  - Klausurvorbereitung unterstützen - schwierige Themen zusammenstellen ()
  - Einblick in "Was hab ich schon verstanden" - basierend auf Topics-Liste
  - "Themen der Woche" mit Selbsteinschätzung (Confidence Score)
  - "Fragen der Woche" aus Plenum - Interaktionsmöglichkeit (offene Fragen einbringen)
  - Feedback pro Blatt angeriggert (max. 1-2 min Umfrage)

- Ablauf im Tutorium: Am Ende Reflexion (über [QR] Code) zur eigenen Bewertung der Aufgaben (Feedback: lief gut) ...nur zugänglich für Personen im Tutorium, da sonst keine eindeutige Einschätzung möglich
  - Teilnehmende haben Einblick in die Ergebnisse (transparente Erhebung, wenn teilgenommen), ggf. als Vergleich der eigener Antwort vs. Gruppe

### Features

# Offene Punkte / Ideen

- [ ] React Joyride - Features präsentieren / Paola Info-Texte für jede Seite einbinden (Intension - in Studie Sprache)
- [ ] Mock Daten für "Erstnutzer"
- [ ] Mentimeter Features (light) - schnelle (anonyme) Rückmeldung, Aktivierung der Studierenden, als Automatisierte Umsetzung (ONE-Click Lösung)
- [ ] Auslesen von Daten (über CSV) für Austausch oder externe Datenanalyse
- [ ] Login Seite als "Einstieg" (über Middleware umsetzbar, beachte Navbar NICHT zugänglich)

## Bugs

- [ ] Seitenwechsel von Analysen (Wöchentliche Übersicht) auf Lernzeit etc. funktioniert nicht...
- [ ] Wöchentliche Analyse nimmt falsche Daten
- [ ] Codes von Surveys und deren Ergebnisse werden nicht gesichert!

### Primäre Features

# Home Seite

- [ ] erste Übersicht von Analysen (mit Link - mehr unter...)
  - [ ] Lernzeit letzte Woche gesamt (+ Trend), letzter Login?, Anzahl Hinweise nötig?, Motivierende Rückmeldung?
- [ ] Badges Übersicht - wie bekomme ich das "nächste Badge"
- [ ] "Whats next?" - letzter Eintrag in "offene Fragen" ODER aus Umfrage!
- [ ] Notification - Was wurde angepasst?
- [ ] Guided Tour - MOCK Daten, um Funktionalität zu zeigen!

- [ ] grid layout für Home Seite → zwei spalten auf desktop, eine auf mobile
- [ ] möglichkeit zur eingabe von einem Nickname, was angezeigt werden soll → sql queries dementsprechen aufstellen
  - [ ] Aktiv bei erster Nutzung ODER falls noch Default "Nutzer" steht
- [ ] "Themen der Woche" mit schnellauswahl für "Confidence" / "Vorwissen"
- [ ] "Fragen der Woche" mit Upvoting System (bezogen auf Gruppe/ Plenum)

# Personal Settings / Profil bearbeiten

- [ ] Initiale Einstellungen über vorgelagertes Formular/ Umfrage
- [ ] Settings Seite einbauen
  - [ ] Profil bearbeiten (Nickname usw.)
  - [ ] Sprache ändern (EN/DE) -> beim code beachten, dass Text möglichst modular sein sollte
  - [ ] Farben ändern (zum Beispiel Dark Mode)?
- [ ] Datenschutz und Ethik über Grafiken beschreiben
  - [ ] Anonymer Modus ermöglichen
  - [ ] Löschen der Daten ermöglichen
- [ ] Interaktion mit Profil-Seite (z.B. Datenschutz hat Konsequenzen) - Internen Prozess definieren und implementieren

# Punkte von Jonas

### Styles

- [ ] Stil evtl. wie in gate/lmu seiten wenn es einheitlich sein soll, sonst alternativ schöner machen
  - [ ] Wie Design anpassen?
- [ ] generell Positionierungen adaptieren, zum Beispiel das X bei Lernzeit und nicht-centered Elemente
  - [ ] Einheitliche Positionierung (rechts oben!)

### Offene Fragen

- [ ] evtl. aufteilung nach Themenbereich (über Tagging, Aufgaben, "Problemart", Zugang Lehrende)
      → wenn ein Thema hinzufügt wird, kann man unter diesem Fragen stellen, damit sinnvoll aufgeteilt wird
- [ ] für jede Frage ein “Thread”, also wenn man auf die Frage clickt, kann man verschiedene Antworten sehen
- [ ] vielleicht möglichkeit für file attachments in Begleitung zu einer Frage/Antwort (für Mobile über BILD?)

### Lernzeit

- [ ] Mehrere Hinweise einbauen (evtl. drei, auch einheitlich, damit es bei der Analyse vergleichbar ist)
      → das erste sollte eher oberflächlich sein, wenn man mehr Hilfe brauchen sollte, dann kann man noch ein/zwei Hinweis/e mit mehr Detail ansehen
      (Mehrstufig als JSON?)
  - [ ] Aktuell nicht vorgesehen... Sekundäre Umsetzung
- [ ] Feedback
      → Anzahl an Hinweisen die gebraucht wurden soll erfasst werden und im Dashboard evtl. angezeigt werden
      → Möglichkeit für Daumen hoch/runter bei den Hinweisen einbauen, evtl. optionaler Textfeld für feedback
- [ ] Lernzeit der letzten/aktuellen Woche anpassen - Optischer Zugriff (Balken, die angepasst werden können)
- [ ] Fokuszeit einstellen (Pomodoro) mit schnellem Feedback am Ende (vgl. Sport-App)

### Analysen

# Aktuelle Woche

- [ ] Anzahl an benötigten Hinweisen anzeigen, sowie Zeit die gebraucht wurde pro Aufgabe
- [ ] Stimmung bei der Beantwortung angeben , mit Filter:
- [ ] Anzahl der eingetragenen Daten (u.a. Zeit, Selbteinschätzung)

# Letzte Wochen

- [ ] Verlauf "Aufgewendete Zeit" - mit Filter für Wochen, Monat, Gesamt
- [ ] Verlauf der Stimmung im Schnitt
- [ ] Aufgaben mit "schlechter" Stimmung als Übersicht / offene Fragen anzeigen
- [ ] heatmap zur Nutzung

# Aktuelle ToDos / bekannte Fehler

- [ ] Dashboard aktivieren über Main NAVBAR
  - [ ] letzter Eintrag ist sichbar. Kein Wert bei fehlendem Inhalt! (MOCK Daten für Anreiz bzw. als Show-Case) / Tracken, ob genutzt
- [ ] Einblendung "Neues Feature" mit Link zum Feature (bis dieses angeklickt wurde bzw. beendet)
- [ ] Einblendung der Lernziele (ggf. mit Änderungsoption!)
- [ ] Optische Anzeige, dass Umfrage bereits beantwortet wurde ( bis 100% optisch, dann ggf. ausblenden!)
  - [ ] Erledigte Surveys optisch hervorheben
- [ ] Nutzernamen selbst angeben bzw. ändern
- [ ] Sprache ändern
- [ ] Zeiterfassung über CREATE realisieren und später zusammenfassen!

- [ ] Optischer Teil
  - [ ] Self Assessment über ganze Breite des Bildschirms (?)

# Hinweise zum aktuellen Programmstand

- [ ] Studylog - Update... (Zeiten anpassen) wird aufgerufen, wenn Eintrag in exercise_log vorhanden ist... sonst create.ts (api/selfasssessment/sheet/) -> besser IMMER neuen Datenbank eintrag machen und dann zusammenzählen!
      Update.ts mit 0 Einträgen (affectecRows) kann dennoch auf update zugreifen (Warum?) -- fehlende Credentials!
- [ ] Duration wird in Sekunden angegeben - bitte prüfen, dass dies auch an allen Stellen der Fall ist
- [ ] Survey... einzelne Fragen innerhalb EINES surveys immer mit unterschiedlichen Namen angeben (sonst wird das überschrieben)

# Anpassungen

- [ ] Dashboard - 3 Gliedrig [Zeit, Mood, Reflexion]
  - [ ] Zeit ohne Farben, Mood über Daumensymnole, Reflexion über Haken/Daumen
  - [ ] Übersicht über aktuelle Woche, Monat, aktuelles Blatt
  - [ ] Text: Eingabe Mood -> Selbsteinschätzung
  - [ ] Bild: Statt Haken--> Mood eingabe anzeigen (Daumen)
  - [ ] Dashboard für Zeit einstellen
  - [ ] Lernziele optional angeben (über Formularansatz)
  - [ ] Hints: Link zur aktuellen Foliensatz (ggf. Seitenanzahl, was hilfreich ist)
    - [ ] logging nötig, wie oft wurde das angeklickt über API Call (wie oft wurde das angeklickt)
    - [ ] Badges auf Beteiligung (mit Hinweis auf nächsten Badge + was hierzu nötig ist)

## Weiteres

- [ ] QR Code in GATE generieren lassen (dynamische Erstellung)
- [ ] Live (Programmier) Aufgaben / Code Snippets abgeben (vgl. GATE light)
- [ ] Weitere Tagging möglichkeiten für "offene Fragen" (z.B: Frage, Kommentar, für später, Orga, Thema unklar/verstanden)
  - [ ] Peer Support für offene Fragen ermöglichen
- [ ] Offene Umfrage für Start des Unterrichts - Was ist noch aus letzter Woche bekannt?
  - [ ] Wiederholungsfragen / Wordcloud oder Blasen mit Text? für Darstellung

# Zugang zur Datenerhebung (Wie kommt man zum Tracking... über GATE, Moodle, PDF, offline allgemeiner Zugang)

- [ ] über Link in Moodle --> verlinkt auf die Übersichtsseite (Dateneingabe)
- [ ] über Link/QR Code in GATE --> verlinkt auf aktuelle Woche ggf. passende Aufgabe direkt markiert
- [ ] scanbare score card (die einfach digitalisiert werden können)

# Tutor Tracking

- [ ] Quiz/Umfrage mit Code zugänglich (Marker für Tutorium - Zeit+Code)
- [ ] Eigene Umfragen gestalten aus "Baukasten" und "typischen Vorlagen" (vgl. weekly survey)
- [ ] Frage: Wie sehr wird das angenommen?
- [ ] Update für QR Code Nutzung
  - [ ] Filter nach Gruppem für GATE ermöglichen
  - [ ] Tracking der offenen Fragen (über QR Code in Tutorium, wann/wie oft zugänglich, Option dies abzuhaken - wenn beantwortet: sonst Sammlung für Klausurvorbereitung!)
- [ ] offene Fragen als Reminder für "spannende Fragen" aus dem Tutorium eintragen
  - [ ] Fragen an Studies stellen / Gruppe
  - [ ] Antworten auf öffentliche Fragen stellen (Inline, ggf. mit Link)

# HomeScreen

- [ ] Wichtige Daten mit ProgressBar zugänglich
  - [ ] Hausaufgaben Blatt (Zeit/Einschätzung / Reflexion)
  - [ ] eigene Lernziele (nach Auswahl)
  - [ ] Vor-/Nachbereitung (Zeit/ Einschätzung)
  - [ ] Weitere Aufgaben Pop-Quizze einbauen (Verständnis, richtig/falsch)
  - [ ] Reflexionsfrage (Hast Du deine Ziele für die Woche erreicht?)

# Off-Topic Features

- [ ] Transparenz... wie werden welche Daten genutzt? Woher kommen "Trends"? Einblicke in Datenauswertung/-erhebung
- [ ] Filteroptionen für Studierende... was wollen die wissen? Free Roaming Optionen!
- [ ] Prokrastination Hilfestellung / Ablenkungen reduzieren (oder tracken?)
- [ ] "Are you sure?" - Konfidenz-basierte Rückmeldung
- [ ] Weitere Lernaktivitäten einbinden (Quantified Self) - in vereinfachter Form als kontext marker
- [ ] Trust...
- [ ] robustness...
- [ ] Kontrolle...
- [ ] Start with WHY... hilfe tooltipp button für Erläuterung auf jeder Seite
- [ ] soziale Features... best buddy system
- [ ] Convenience... letzte Einstellungen speichern, Customizable
- [ ] vereinfachtes Journaling - Kurze Reflexion (Cats! Verständnis 1-5Sterne, Quick Summary (was hast du gelernt), was ist der nächste schritt/ Thema?) nach JEDER Einheit
- [ ] Aufgaben - Verbesserung (Frage nach: Wie schwierig war die Aufgabe? Wie gut lies sich das mit dem gegebenen Material lösen?)
- [ ] Anonymität als Booster für Interaktion nutzen
- [ ] "informelle Rückmeldungen" oder Interaktion mit Tutoren ermöglichen (freundschaftliche Basis bei Tutoren unterstützen)

- IDEE: Positiver Blick (Das hast du schon gelernt) ODER Defizitorientierung (Das hast du noch nicht verstanden)

# Dateneingabe ermöglichen

- [x] Umfrage Grundfunktionen
- [ ] Umsetzung der wöchentlichen Umfrage (Tracking der offenen Fragen )
- [ ] Umfragen zu eigenen Lernzielen (Eingabemöglichkeiten entsprechend freigeschalten)
  - [ ] Anpassung möglich (über Profil, Änderung tracken + Umfrage "Warum")
  - [ ] gezielte Umfrage, was getrackt werden sollte
- [ ] initiale Umfrage, welche die Einstellungen speichert bei User
- [ ] weitere Umfragen ergänzen... Frontend für Tutoren?
- [ ] Reflexionsfragen (zum Abschluss)
  - [ ] Notification (ausschaltbar? Zuordnbar)
- [ ] Lernziele (SMARTe Lernziele)

- [ ] ARS Komponenten (Umfrage hinter QR Code/PIN verstecken)
- [ ] Zugang zu Daten
  - [ ] MC Fragen
  - [ ] Freitext

- [ ] Quizze zu einzelnen Themen
  - [ ] automatische

- [ ] Interface Timer
  - [ ] Abständer zwischen Icons vergrößern
  - [ ] Eindeutige Icons/Text nutzen
  - [ ] Blatt wechsel Option einbauen
  - [ ] Tagging einbauen (fix, aus bestehenden Datensatz; Neu)
  - [ ] Vorgefertigte "Timerzeiten" / Fokustimer einstellen

- [ ] Dashboard
  - [ ] aktuelle Wochenübersicht (Zeit, nach Woche / Monat)
  - [ ] Sheet overview

  - [ ] log File Übersicht/Einträge entfernen
  - [ ] Reflexionsfragen nach Eingabe von Daten ()
  - [ ] zusammenfassung "schwierige Themen" für Übersicht

- [ ] Gamifikation
  - [ ] Badges einbinden (welche? Wo sichtbar?)
    - [ ] auf Beteiligung an Umfragen/ Aufgaben (erste Nutzung, 4x bronze, 8x silber, 10x gold, 13x Platin)
    - [ ] Vorschau auf "nächsten Badge" (+ Info was nötig ist)
  - [ ] (sozialer Vergleich) bei Aufgaben/Aktivitäten:
    - [ ] Info zum Durschnittswert, wie lange Bearbeitung gebraucht hat/ wie schwer das gefallen ist

- [ ] Kalender
  - [ ] Funktion zur Planung
  - [ ] Funktion zur Prüfung, wie App genutzt wurde (Heat-Map)

- [ ] Eigene Zeitplanung mit geplanter Anwesenheit (Anwesenheitscheck)
  - [ ] "Ich komme ins Tutorium" Button -> Feedback-Frage, wenn dies nicht passiert

## Erweitertes Tracking

- [ ] Idee: Eigene Ziele tracken (Baukasten bereitstellen)
- [ ] Wiederholung von "alten Aufgaben" mit Zeittracking
- [ ] Logins tracken
- [ ] Check-Ins... Kurze Umfrage zum aktuellen/letzten Blatt (Aufwand, was gelernt, was offen geblieben ist) -> Eventbasiert (z.B. nach Abgabe)

# Datenbank

- [ ] Datenbank prüfen/vereinfachen
- [ ] Erweiterungen mitdenken
  - [ ] Weitere Aufgaben ergänzen

# Dashboard

- [ ] Letzte Wochen einsehen
- [ ] Bearbeitung von Daten ermöglichen

# Bugs

- [ ] Zeit bei SeAs wird immer neu gestartet
- [ ] Pause/Stop Funktion
  - [ ] Keine Ausgabe der (bisheigen) Zeit /Mood
  - [ ] Update von Mood/Zeit wird nicht angegeben/ sichtbar (vgl. Icons)

# Updates

- [ ] Sicherheit -Injektions vermeiden / Server-Client prüfen

## Teacher Dashboard (November)

- [ ] Durchscnnittswerte anzeigen (Dauer pro Aufgabe, "Was ist schwierig?")
- [ ] Übersichten

#### Aus SEAS Projekt offen

### Primary features (Now)

- [x] Lehrendenansicht
  - [x] Create
    - [x] course
    - [x] exercise_sheet
    - [x] exercise
    - [ ] (question)
  - [ ] (Vorschläge: als Erklärung könnten Sie … angeben)
- [ ] QR Code Generator
- [x] Timer (Start / Stop über Button oder Scan des QR Codes)
  - [x] Erfasst die Lernzeit für einzelne Aufgaben (oder das Übungsblatt)
  - [x] Ampel nach Beendigung - Abfrage - grün: gut - gelb: gab Probleme - rot: nicht verstanden
- [x] Login über LMU SSO
  - [x] Authentication with JWT and / or Session Management
    - There is no Authentication between backend and frontend. The user is not known to the frontend and only authenticated with sso Headers from the shibboleth provider
- [x] Lösungen (Lösungsschritte / Lösungshinweise / Kontrollergebnisse)
  - [x] Lösungen je nach Zeit anzeigen
    - Wenn ein Nutzer mehr als fünf Minuten an einer Aufgabe erfasst hat, wird das Hilfe-Icon, hinter dem sich die Lösungen verbergen, grün hervorgehoben. Andernfalls ist es ausgegraut.
  - [x] Möglichkeit zum Abgleichen / Abhaken (habe ich das richtig gelöst?)
    - Es gibt eine Selbsteinschätzung / Bewertung und Lösungsvorschläge. Somit ist ein Abgleich möglich.
  - [x] Abgabe der Lösungen integrieren
    - [x] MVP: Link zur Abgabe einbauen
    - Der Link zur Abgabe ist derzeit ein Dummy
      - [ ] Link zum Übungsblattmodell hinzufügen.
- [ ] Rückmeldung (in irgendeiner Form textuell)
- [x] Lerndatenansicht / Dashboard
  - [x] MVP
  - [ ] Genauere Aufschlüsselung (Tag / Woche / Monat / Semester)
    - für die erste Studie und den kurzfristigen Test ist eine Langzeitübersicht überflüssig
    - [x] Übersicht pro Blatt mit Farbcodierung nach der Selbsteinschätzung
    - [ ] Aufgabe (onClick) aufgeschlüsselt mit Selbsteinschätzung(Freitext) und Gegenüberstellung zur Musterlösung.
  - [ ] (Ranking -> Secondary features)

### Secondary features (Next)

- Benachrichtigungen (Pushbenachrichtigungen und Rückmeldung direkt in der Applikation):
  - Leg es weg!
  - Wir haben dich vermisst!
- Ranking (Vergleich mit anderen über Platzierungen)
- Zeitvorgaben zu Aufgaben hinzufügen
- Rückmeldung anhand von langfristigen Daten (z.B. "Du lernst immer nur Mittwochs ...", "Du hast meistens Probleme mit der letzen Aufgabe...")
- add visuals to this README

### Tertiary features (Later)

- Soziales Netzwerk
  - interner Chat
  - Intelligente Gruppen- / Tandembildung
- [ ] Peer Learning...
- Nutzergruppen
  - Dozenten können Zugriff auf ihre Kurse an z.B. Übungsleiter/Studis über Nutzer-ID oder Nickname erteilen.
- Eingebaute Quizzes
  - vertiefende / Verständnisfragen (wahrscheinlich Auswahlfragen) <= Asynchrones ARS?
- ähnliche Aufgaben zur Vertiefung
- Chatbot der Fragen unter Angabe von Quellen beantwortet.
- Gating (Aufgaben werden nacheinander zu bestimmten Zeiten freigeschaltet um tägliche Teilnahme zu motivieren)

## Authors and acknowledgment

Owner: [Armin Egetenmeier](https://www.tel.ifi.lmu.de/team/mitarbeitende/armin-egetenmeier/index.html)

## License

Nur für Forschungszwecke einzusetzen; sämtliche Recthe

## Project status

In development

### Typische Fehler

# In Dev Modus... undefined/

user wird nicht angegeben
.env.local Datei erstellen (global, Datei im Projektverzeichnis) mit Inhalt:
'NEXT_PUBLIC_ROOT_URL=http://localhost:3000'
