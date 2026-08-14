# 17.03.2026

## Gemacht:

- [ ] hinweise
- [x] pdf upload blätter
- [ ] tasks seite für jedes blatt
      -> bySheet api für GET, POST, PATCH, DELETE
      -> tasks/[sheet_id].tsx für anwendung der api

## TODO:

- [ ] hinweise fertig
      -> referenzen vorlesungsfolien für blatt 1-3
- [ ] evtl. mehr features für tasks, andere attribute auch darstellen
      -> completed, created_at einbauen?
- [ ] (pdf lesen)
- [x] exerciese nutzen statt tasks
- [x] lösungen exercises
- [ ] hinweise exercises einbauen
- [x] analysen bug fixen
- [ ] custom tasks übernehmen als idee -> bei lernzeit unten
- [ ] hinweise wenn zeit läuft wenn seite verlassen, daten speichern
- [ ] pomodoro timer toggle -> zeit tracken vs pomodoro optionen mit hinweisen
      -> neue spalte in study_log
- [x] dropdown bei aktivität wie bei wöchentliche übersicht
- [ ] logs/zeiten bearbeiten können, für diese und letzte woche
- [ ] überlegen was bei übersichten hilfreich
      -> heat map/grid mit zeiten wo man mehr oder weniger gemacht hat
- [ ] pomodoro stats?
- [ ] bookmark/star/tagging für aufgaben -> zusammenfassung der aufgaben mit denen man probleme hatte
      -> auch für die "custom" tasks aus offene Fragen
- [ ] offene aufgaben für studierende in offene Fragen -> public und private
- [ ] profile edit Name/Nickname anpassen, andere einstellungen anschauen

# 31.03.2026

# Gemacht

## bug fix Analysen

    - hits array bei jedem rerender neu initialisiert -> jedes mal neues array und referenz
    - set values für hits in useeffect verursacht re-render da hits dependancy war und sich verändert hat
    - fängt wieder an, geht als endlosschleife weiter
    - alternative useMemo schaut auf die werte statt auf die referenzen und es wird gecached

- [ ] hinweise fertig
      -> referenzen vorlesungsfolien für blatt 1-3
- [x] exerciese nutzen statt tasks
- [x] lösungen exercises
- [x] analysen bug fixen
- [x] dropdown bei aktivität wie bei wöchentliche übersicht
- [x] profile edit Name/Nickname anpassen
- [x] logs/zeiten bearbeiten können, für diese und letzte woche

## TODO:

- [ ] evtl. mehr features für tasks, andere attribute auch darstellen
      -> completed, created_at einbauen?
- [ ] (pdf lesen)
- [ ] custom tasks übernehmen als idee -> bei lernzeit unten
- [ ] hinweise wenn zeit läuft wenn seite verlassen, daten speichern
- [ ] pomodoro timer toggle -> zeit tracken vs pomodoro optionen mit hinweisen
      -> neue spalte in study_log
- [x] letzte woche unten dran lernzeit, hinweis z.B. ausgrauen
- [x] überlegen was bei übersichten hilfreich
      -> heat map/grid mit zeiten wo man mehr oder weniger gemacht hat
- [ ] pomodoro stats?
- [x] bookmark/star/tagging für aufgaben -> zusammenfassung der aufgaben mit denen man probleme hatte
- [ ] -> auch für die "custom" tasks aus offene Fragen
- [ ] offene aufgaben für studierende in offene Fragen -> public und private
- [ ] überlegen wie man bei zeiterfassung rückgängig machen kann -> undo button bei zeiten für den letten wert
- [ ] neus blatt unter dem aktuellen bei zeiterfassung
- [ ] todos als seperates readme
- [ ] hinweis bei verlassen der lernzeit seite
- [x] dark mode
- [ ] präferenzen, datenschutz, gate daten
- [ ] aufgaben filtern zeit die gebraucht wurde und selbsteinsch. und bookmarks
      -> evtl. bookmarks usw. unten drunter bei lernzeit

## Punkte

- [ ] wie hinweise integrieren, damit diese unter exercises gut darstellbar sind
- [ ] hinweise exercises einbauen mit feedback/rückmeldung funktion
      -> evtl. nur als erweiterter teil (idee für ba thesis)
- [ ] neue aufgaben generieren lassen (auch ba thesis idee)

# 15.04.2026

## Gemacht

- [x] dark mode
  - momentan in local storage und toggle in header
  - vllt in datenbank für nutzer speichern -> und toggle in settings seite
- [x] letzte woche blatt zeiterfassung unter aktuelle
  - zeit lässt sich im nachhinein anpassen
- [x] pomodoro timer
  - is_pomodoro auf true in study_log wenn pomodoro benutzt/ wenn timer abgelaufen
- [x] bookmarks
  - momentan nur auf der Übersichtseite die Option bookmarks zu setzen (für die Aufgaben der vergangenen Woche)
  - noch keine automatischen bookmarks wenn eine bestimmte leistung nicht erreicht wurde

## TODO

- [x] pomodoro und timer persistent machen, dass es bleibt
      -> nötig, da es warnung schon gibt??
- [x] automatisches bookmarking
- [x] dark mode in profile edit und db
- [x] sortierung anschauen bookmarks als feat
- [x] bookmarks auch bei lernzeit
- [x] bookmarks attribute
  - is_deleted
  - deleted_at
  - deleted_time
  - evtl. user_created/auto_created
- [x] pomodoro auch 2min als option
- [x] pomodoro endnachricht als alert
- [x] pomodoro aufgabe wechseln beachten -> alert
- [x] alterts als bestätigung für seite verlassen etc.
- [x] lernzeit seite kompakter, aktuell nach oben, bei offene fragen auch
- [x] in header profile editor/anmeldung, hilfe button und so da
- [x] tages/monats übersicht bei analysen statt wöchentlich
- [x] logs raus, exercises -> tasks, sheets -> lernaktivität?
- [x] paola feeback darkmode und nach oben
- [ ] gespeichertes Lernziel, plus button für neue Meilensteine, Meilensteine in die db
- [x] home offene fragen unter lernaktivitäten und progress pill
  - [x] letzte woche und letzten zwei wochen zum vergleichen
- [ ] user managment überlegen wie rechte gestalten -> student, tutor, prof, forscher
- [x] sprachen toggle in einstellungen

  29.04.2026

- [x] alert bei verlassen profile edit seite ohne zu speichern
- [x] änderungen speichern als button
- [x] user überlassen ob boomarks automatisch gemacht werden
  - momentan als option unter profile/edit
  - bei manuellem entfernen von bookmarks bleibt es als deleted und kommt nicht automatisch wieder
- [x] tages und monatliche übersicht verbinden
      -> uhrzeit beim klicken bei monatlich : tooltip
- [x] paola feeback darkmode und nach oben
- [x] login seite wie bei https://studie.tel.ifi.lmu.de/
- [x] dbml database overview
- [x] fix translations (e.g. pomodoro)
- [x] login seite
  - sicherheit checken -> z.B sql injection aber auch die ux/nachrichten die angezeigt werden
- [x] TODO: session managment, cookies?
  - [x] für login nicht
- [x] encryption (crypto.scrypt von node sollte ok sein)
- [x] translations ergänzen
- [ ] linting einrichten?

tests:

- pomodoro
- profile edit
- bookmarks
- login

# 13.05.2026

## Gemacht

- [x] automatisches bookmarking
- [x] pomodoro endnachricht als alert
      -> fix translations error bei ende timer
- [x] lernzeit seite kompakter, aktuell nach oben, bei offene fragen auch
- [x] home offene fragen unter lernaktivitäten und progress pill
  - [x] letzte woche und letzten zwei wochen zum vergleichen
- [x] änderungen speichern als button
- [x] user überlassen ob boomarks automatisch gemacht werden
  - momentan als option unter profile/edit
  - bei manuellem entfernen von bookmarks bleibt es als deleted und kommt nicht automatisch wieder
- [x] tages und monatliche übersicht verbinden
      -> uhrzeit beim klicken bei monatlich : tooltip
- [x] paola feeback darkmode und nach oben
- [x] dbml database overview
- [x] fix translations (e.g. pomodoro)
- [x] login seite wie bei https://studie.tel.ifi.lmu.de/
  - [x] sicherheit checken -> z.B sql injection aber auch die ux/nachrichten die angezeigt werden
        -> sollte durch mariadb connector escaping gelöst sein
  - [x] TODO: session managment, cookies? -> nein
  - [x] encryption (crypto.scrypt von node sollte ok sein)
- [x] translations ergänzen
- [ ] linting einrichten?
- [x] milestones auf der homepage
  - [ ] gespeichertes Lernziel dazu
  - [ ] akutuell seperate tabelle in db
  - [ ] überlegen was sinnvolle attribute (zusätzlich wären)

* [x] sso login als option
  - [ ] hat momentan keine echte anbindung zu SSO, muss verbunden werden
* [ ] sso_id als username speichert wenn keine username per sso vorhanden
* [ ] bezug user zu kurs -> mehrere Kurse, aktivierungscode/qr als registrierung zum kurs
* [ ] rechte überlegen z.B. als tutor und student, mehrere Vorlesungen
* [x] preferences table machen user_preferences inklusive nickname
* [ ] bei is_tutor kurs angeben -> aber was wenn mehrere Kurse
* [x] neue zeilen bei bookmarks bei situation beide flags vorhanden (auto und user created)
  - [x] oder doch einfach timestamps anstatt von den booleans?
* [x] surveys auch kompakter als seite
* [x] dark mode anschauen
* [x] meilensteine speicherbutton und bei lernzeit auch sichtbar (drunter)
      -> ba meilensteine mit llms
* [x] letzte offene frage sichtbar unter home page -> antwort button
      -> auch ba
* [x] bei monatliche übersich KW -> wöchentliche Übersicht mit zurück button
  - [x] refactor kalender zu react-calendar
        -> evtl. auch zwei Monate, bessere Semesterübersicht
* [x] besseres mood eingabe bei der lernzeit mit smilies
* [ ] course membership table
  - [ ] refactor noch nötig

# meeting 27.05.2026

- [x] grüner smiley beim speichern
  - [x] symbole links davon weg, ersetzt
  - [x] schauen dass sich Self-assessment ändert
- [x] smiley auch bei letzter woche unten bei lernzeit
- [x] monatliche übersicht 2 monate per default
- [x] evtl. ausgrauen profile/edit für nicht implementierte features
- [ ] einsichten wechseln können als admin/forscher
  - [x] dashboard artige übersicht
- [x] is_deleted_at, auto_created_at, user_created_at, und neue zeile
  - [x] bookmarks deleted_at nochmal anschauen
- [x] login seite integrieren anschauen
- [x] drag and drop milestones homepage
  - [x] drüberhovern zum beschreibung sehen
  - [x] erstmal nach zeit sortiert, rumziehen soll möglich sein, links nach rechts angelegt
  - [x] plus minus für priorität setzen -> nicht wirklich nötig wegen drag and drop
- [x] hinweise ui verbessern floating window
- [x] 20 teilnehmer activation codes dsb001, dsb002, ...
- [x] icons -> tooltips
      -> tooltips für bookmark, clock und chevron icons bei der lernzeit
- [x] letzte woche unten dran lernzeit, hinweis z.B. ausgrauen
      -> vorwochen-karte ausgegraut

<!--* [ ] Settings -> General -> Expand Visibility, project features, permissions -> CI/CD toggle ; Settings -> CI/CD -> Runners-->

- [x] bei lernzeit letzter Woche auch die einschätzung ändern können
      -> einschätzung erläutern stattdessen -> informationen nachtragen, betonen dass details angegeben werden können
- [x] gedankensymbol in der bar bei lernzeit überlegen, hovern für gedanken
- [x] bug wenn von tagesübersicht zurück zu monatsübersicht -> aktueller monat links -> muss rechts sein
- [x] oben die kurse -> als filterung benutzen (dashboard)
- [ ] große meilensteine fixen
- [x] abhaken von meilensteinen -> seperate übersicht
- [x] user hinzufügen in dashboard
- [x] pro kurs aktivierungscodes -> kurs als präfix dann nächste zahl vorschlagen als suffix
  - [ ] ein user -> eine Rolle per Kurs (student, tutor, prof) -> kann viele Kurse haben
  - [ ] course activation code -> neu nutzbar -> enrollment in einem Kurs ODER tutor werden (verschiedene Codes für die verschiedenen Rollen können vergeben werden)
  - [ ] momentan user activation code auch noch parallel aktiv
- [x] lernzeit mehrere kurse integrieren anschauen -> auch darstellung der homepage, analyse usw.
  - [ ] nur für lernzeit und analyse momentan -> wahrsch. auch für hompage
  - [ ] evtl bookmarks generell halten, milestones auch -> offene Fragen auch?

- [x] tags offene fragen
  - [ ] filterung etc. dazumachen
- [x] tutor lernzeit weg
- [x] profile rechts
- [x] meilensteine ergänzen können auf meilensteine seite
- [x] meilensteine als subpunkte zu zielen -> kurszeile, lernziele etc. -> evtl. als überpunkte mit dropdown für konkrete sachen
  - [x] dropdown funktion noch implementieren
- [ ] bookmarks evtl. mit timestamp -> analytics calendar/hompage erscheinen -> meilensteine auch
  - [ ] aktuell nur meilensteine mit datum -> erscheint im kalendar als flagge
- [x] mock beispiel wenn noch noch in einem kurs -> showcase / gast zugang -> verständlich damit funktion klar ist
- [x] studie login wie bei kurs login -> ein aktivierungscode -> optional direkt in einem kurs einschreiben
- [x] react joyride probieren bei mock daten
- [ ] lernaktivität generell halten hompage,
- [ ] offene fragen tagen, meilensteine?
- [x] homepage pill echte daten benutzen

- [ ] bookmarks datum -> evtl. prüfungstermin? -> eher vor der prüfung
  - [ ] offen wie man es am besten mit einbindet
- [x] fertige meilensteine nach rechts schieben auf der homepage
      -> fertige ziele rutschen in der goals-card ans rechte ende
- [x] evtl. "ziele" oder "meine zeile" -> als überpunkte und meilensteine als unterpunkte -> auch in db "milestone" zu "goals"
      -> db: milestone -> goal, milestone_subtopic -> milestone (nur init-db.sql, keine migration)
      -> api/goals + api/milestones, components/goals-card.tsx, pages/self_assessment/goals.tsx
- [x] button meilensteine -> meilensteine generieren, hilfe bei der erstellung -> popup für daten eingabe, fragen in popup daraus erstellen
      -> components/goal-generator-dialog.tsx (schritte pro zeile oder aufteilung in wochenetappen)
- [x] direkt zu index.tsx schicken wenn erster login
- [x] url zugriff einschränken bei tutor sicht -> auch generell whitelist für verschiedene rollen
      -> utils/routeAccess.ts, greift im Layout
- [x] meilensteine tags für kurse (optional) mit farben
      -> goal.course_id + utils/courseColors.ts
- [x] verschiedene balken für die verschiedenen kurse bei den meilensteinen

- [x] studie_uct teach endpoint einschränken
      -> utils/teachAuth.ts: seiten per getServerSideProps, apis per requireProfApi + besitzprüfung
- [x] diese auf englisch studie_uct
      -> mood-namen/-texte zentral in utils/moods.ts (englisch, alte deutsche werte werden weiter gemappt)
      // Mood Barometer - utils/moodBarometer.tsx
      moodQuestion: "Wie würdest du deine Leistung bei dieser Aktivität einschätzen?",
      moodThoughtsPlaceholder: "Teile deine Gedanken hierzu ...",
      moodSavedSuccess: "Eingabe erfolgreich gespeichert.",
      moodTop: "top",
      moodNormal: "normal",
      moodBad: "miserabel",
      moodLabelPerfect: "Perfekt",
      moodLabelGood: "Gut",
      moodLabelNeutral: "Normal",
      moodLabelBad: "Schlecht",
      moodLabelTerrible: "Miserabel",
      moodDecrease: "Schlechter",
      moodIncrease: "Besser",
      moodSaveError: "Speichern fehlgeschlagen",
- [x] fix db für /teach create endpoint
      -> create/update prüfen kursbesitz, datum wird normalisiert (ISO), exercise.position wird gesetzt
- [x] auth von /teach nur für prof zugänglich
- [x] exercise reihenfolge ändern können (für teach)
      -> neue spalte exercise.position + hoch/runter buttons in /teach/exercises
- [x] datum einfacher ändern können
      -> datum direkt in der blattliste in /teach/create_sheet änderbar (updateSheet nimmt einzelfelder)
- [ ] survey generieren können und einfach einfügen können (mit json strukturieren) siehe db survey_questions
- [ ] bei daten löschen -> popup wo man gründe angeben kann (mit liste von gründen und freitext zur ergänzung)
  - [x] daten momentan in deletion_reason tabelle gespeichert
  - [ ] bei homepage nachricht dass löschung der daten beanfragt wurde als info + hilfe button zum rückgängig machen mit email

- [ ] leave course und delete data nach unten -> inhaltlich aufteilen der einstellungen
- [x] privacy anpassen, klar machen mit wem man teilt
      -> upvotes einbauen (wenn für andere studis sichtbar) für offene fragen und privacy anpassen
      -> neue tabelle task_vote (+ migration), api/tasks/public.ts (nur eigene kurse, anonym) und api/tasks/vote.ts (toggle)
      -> taskmanager: sichtbarkeit wird explizit gewählt + erklärt, etikett schaltet nachträglich um, karte "fragen aus deinem kurs" mit upvotes
      -> öffentliche fragen brauchen einen kurs; zurück auf privat löscht die stimmen
      -> latestPublic ist jetzt auf die eigenen kurse begrenzt (siehe "checken ob die public frage auf kurs begrenzt sind")
      -> datenschutz-karte in profile/edit listet auf, wer was sieht
      -> api/tasks.ts nutzt jetzt session-cookie statt nur sso-fallback (sonst gehörten fragen bei cookie-login dem fallback-user)
- [x] über url nicht auf blätter zugreifen können bei dem man nicht im kurs ist
      -> utils/courseAccess.ts (mitgliedschaft oder kursbesitz)
      -> getServerSideProps in self_assessment/sheet/[id].tsx + apis sheet/[id], sheet/byCourse, exercise/withLogs, exercise/bySheet (GET)

- [x] vereinfachen zugriff auf alte blätter -> unterscheidung vl zeit und klausur vorbereitungszeit (wiederholung einplanen)
    - [x] an der linken seite ein menu mit den alten blaettern
      -> components/sheet-sidebar.tsx mit modus "vorlesung" (aktuell + frühere) und "klausur" (wiederholungsliste), gesperrte blätter ausgegraut
- [x] kleine hilfe readmes für die jeweiligen seiten
      -> components/page-help.tsx (fragezeichen unten rechts) + utils/pageHelp.ts, texte in translations; README_STUDENT.md ergänzt

- [ ] auf login seite oben rechts ein fragezeichen was zur student readme führt
- [ ] student readme weekly view fehlt + reihenfolge anpassen

- [/] email bei beantragen von löschung der Daten, oder Kontakt banne
      -> beim beantragen der löschung der daten halt die gründe als liste und freitext
- [x] caendar doppelte wochen in zwei monate ansicht
- [x] checken ob die public frage auf kurs begrenzt sind
      -> waren sie nicht (latestPublic über alle nutzer); jetzt kursgebunden, siehe oben


- [ ] meldefunktion bei den offenen Fragen



### Feedback Studie

The error messages were in German.
there are other options written in Dutch/German on this App which makes it difficult to test it.
; there are actions I cannot press or do where I am shown a red circle icon when I press them (Hier fehlte wohl die Einführung... wobei ich nicht sicher bin, auf was sich das bezieht)
Maybe change format to more familiar 3/8 - 9/8 (Wochenformat ist noch Tag/Monat)

This was most confusion. Can switch it on or off but couldnt press play until I added a task - ie wasnt clear. The task added was for 6 minutes but the 15mins did not change. Unsure about the relation.
![alt text](images/1786695742006.png)

For this study, can public questions be restricted to designated tutors/teachers rather than being visible to all students in the course?
Mir ist noch aufgefallen, dass ich die Daten von einer anderen Person sehen kann, wenn ich eingeloggt bin... hier scheint es eine andere ID zu nehmen. Könntest du das nochmals prüfen?






<!-- Studies as a course-parallel entity -->
<!-- - New tables study, study_membership, study_activation_code in init-db.sql, mirroring the course trio, plus types in types/db.ts. -->
<!-- - pages/api/study/join.ts and pages/api/study/myStudies.ts (copies of their course siblings), and a study branch in auth/validate_code.ts + auth/register.ts. -->
<!-- - contexts/StudyContext.tsx (useStudy()), wired into _app.tsx. -->
<!-- - A "Join a study" card + "My Studies" list in profile/edit, alongside the existing course-join card. -->
<!---->
<!-- Optional code at registration + demo course -->
<!-- - register.ts no longer requires a code; login/index.tsx now shows username/password directly with the code field optional (button label switches to "Create account (demo)" when no code). -->
<!-- - No code → the user is enrolled in a seeded demo course (DEMO_COURSE_ID = 900, with a demo sheet/exercises) as a read-only preview. CourseSwitcher shows a "Demo" badge. -->
<!-- - dropDemoMembership (in utils/constants.ts) is called from course/join.ts and study/join.ts, so the demo disappears once the user joins something real via a code in profile/edit. -->
<!-- - DE/EN translations added for all new strings. -->
<!---->
<!-- Login activation box accepts personal, course, and study codes (existing auto-detection extended) — and can be left empty. -->
<!---->
<!-- - A study gives membership but does not auto-enroll into any course; the richer in-study experience and seeding demo analytics data are deliberate follow-ups. -->
<!-- The demo course shows the real (empty) milestones/tasks UI plus the seeded sheet/exercises so the structure is visible. -->

### Umsetzung Feedback Studie

- [x] fremde Daten trotz Login sichtbar
      -> getAuthenticatedUser fiel bei Cookie-Login immer auf Nutzer armin5e zurück;
      jetzt erst Session-Cookie, dann SSO-Header, kein stiller Fallback mehr (DEV_FALLBACK_SSO_ID nur lokal)
      -> betraf alle Lern-APIs
- [x] deutsche Fehlermeldungen
      -> alle in pages/api auf Englisch
- [x] deutsche Beschriftungen
- [x] Wochenformat
- [x] rotes Verbots-Icon ohne Erklärung
      -> Wochen ohne Daten im Dropdown nicht mehr `disabled` (nur noch grau + „(no data)“)
      -> deaktivierte Timer-Buttons (Play/Erledigt/Hinweis) haben jetzt Tooltips „erst eine Aktivität auswählen“
- [x] Pomodoro-Verwirrung (Play erst nach Aufgabenwahl, 15 min ändern sich nicht)
      -> Timer sagt statt „Start a task!“ jetzt „Pick an activity from the list below, then you can start the timer.“
      -> bei aktivem Pomodoro: Zeile „Pomodoro block: X min · Studied so far: mm:ss“ + Erklärung, dass der Block rückwärts läuft und am Ende automatisch speichert
- [x] öffentliche Fragen nur an Tutor:innen/Lehrende
      -> neue Spalte `tasks.share_scope` ('course' | 'staff')
      -> dritte Sichtbarkeitsstufe „Teaching staff“ im Taskmanager (Etikett schaltet privat -> Kurs -> nur Lehrende durch)
      -> `getStaffCourseIds`/`isCourseStaff` in utils/courseAccess.ts; tasks/public, tasks/latestPublic und tasks/vote filtern entsprechend
