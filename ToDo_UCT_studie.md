Nötige Features:
* Login für eine Veranstaltung (nur Studierende, kein SSO, Sutdierende können sich mit Code in Kurs einschreiben)
* Self-assessment (Zeiterfassung mit Pomodoro, Hinweise, Selbsteinschätzung)
* Goal-setting (mit Milestones) - basierend auf 
* Dashboard (Zeit-, Aktivitätenview, OHNE logs, OHNE sheets)
* Umfrage - Feature
* offene Fragen
* Profil (nutzernamen ändern, aus Kurs austragen, Löschen der Daten anfragen)
* Home-Dashboard: Lernziel, Umfragen, Letzte Aktivitäten (gesamtzeit der letzen 7 /14 Tage), letzte Eingaben bei offene Fragen

Sekundär
* Tutor View (ohne "offene Fragen") - für Auswertung zu Umfragen (KEIN direkter Login benötigt)
* ReadMe - Was kann in den einzelnen Seiten gemacht werden (Student view)

Optional:
* Teacher View (zur Eingabe der Tasks/Exercises über UI? Alternativ Eingabe über Datenbank direkt) -(KEIN direkter Login benötigt)


Nicht benötigt/streichen:
* Tutorial / JoyRide
* Hinweise auf Gamification
* Bookmarks


Notizen zur Implementierung
- Beantragen löschung der Daten
    - momentan einfach eine column mit deletion_requested_at
    - das könnte anders gemacht werden, z.B durch Email etc., momentan müsste es manuell durchgegangen werden nach der studie

