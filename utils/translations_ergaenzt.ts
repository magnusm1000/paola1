export type Language = "DE" | "EN";

export const translations = {
    DE: {
        // ========================================
        // ALLGEMEINES
        // ========================================
        titelTool: "PAOLA - Entwicklungsumgebung",
        start: "Starten",
        back: "Zurück",
        save: "Speichern",
        cancel: "Abbruch",
        confirm: "Bestätigen",
        delete: "Löschen",
        loading: "Laden...",
        error: "Fehler",
        success: "Erfolg",

        // ========================================
        // STUDIERENDEN SICHT
        // ========================================

        // Home Seite - pages/index.tsx
        loadingDashboard: "Lade Dashboard...",
        welcome: "Willkommen zurück",
        tasks: "Aufgaben der aktuellen Woche",
        tasksDesc:
            "Hier finden Sie einen Überblick über aktuelle Aktivitäten. Notieren Sie ihre Lernaktivitäten, um einen Überblick zu erhalten.",
        tasksInput: "eintragen",

        // MainNav Bar - components/main-nav.tsx
        labelhome: "Home",
        labelquestions: "offene Fragen",
        labellearningTime: "Lernzeit",
        labelanalysis: "Analysen",

        // SurveyList - components/survey-list.tsx
        noSurveys: "Keine Umfragen verfügbar.",
        learningGoalLoading: "Lade Lernziele...",
        learningGoalTitle: "Ihr gespeichertes Lernziel",
        learningGoalNew: "Lernziel neu setzen",

        // Input QR Code - pages/input_qr/index.tsx
        inputQRTitle: "QR-Code Umfrage",
        inputQRDesc:
            "Scannen Sie den QR-code oder geben Sie den bereitgestellten Code ein.",
        inputCQRcode: "Code eingeben",
        inputQRHeader: "Bitte QR-Code scannen oder Code eingeben:",
        inputQRPlaceholder: "6-stelligen Code eingeben",
        inputQRValidating: "Prüfe Code...",
        inputQRContinue: "Weiter",
        inputQRInvalid: "Ungültiger Code",
        inputQRError: "Fehler beim Prüfen des Codes",
        inputQRRequired: "Bitte 6-stelligen Code eingeben",

        // TasksPage - pages/tasks/index.tsx & components/taskmanager.tsx
        tasksPageTitle: "Offene Fragen & Themen",
        tasksPageDesc1:
            "Notieren Sie unklare Themen und offene Fragen als Erinnerung für sich.",
        tasksPageDesc2:
            "Hinweis: Private Einträge sind nur für Sie sichtbar, während Public-Einträge auch für Ihre Lehrenden und Tutoren einsehbar sind.",
        labelquestionsDesc:
            "Notieren Sie unklare Themen und offene Frage als Erinnerung für sich.",
        taksLoading: "Lade Aufgaben...",
        currentTasksOpen: "Aktuelle offene Aufgaben",
        noCurrentTasks: "Derzeit sind keine offenen Aufgaben vorhanden.",
        createAt: "Erstellt am",
        addTasksPlaceholder: "Neue offene Frage oder Thema hinzufügen...",
        addTaskButton: "Hinzufügen",
        markComplete: "Als erledigt markieren",
        deleteTask: "Aufgabe löschen",
        taskArchiveTitle: "Archivierte und ältere Aufgaben",
        noArchivedTasks: "Es sind keine archivierten Aufgaben vorhanden.",
        loeschen: "Löschen",
        bestaetigen: "Bestätigen",
        abbruch: "Abbruch",
        taskPrivate: "Private",
        taskPublic: "Public",
        taskErrorPrefix: "Fehler: ",

        // Survey Page - pages/survey/index.tsx
        surveyLoading: "Umfrage wird noch geladen...",
        surveyThankYou:
            "Vielen Dank für die Teilnahme!\nDie Ergebnisse wurden erfolgreich übermittelt.",
        surveyError:
            "Ein Fehler ist aufgetreten. Bitte später erneut versuchen.",

        // Self Assessment Overview - pages/self_assessment/index.tsx
        dashboardTitle: "Dashboard - Paola",
        showWeeklyOverview: "Wöchentliche Übersicht anzeigen",
        showActivityOverview: "Aktivitäten Übersicht anzeigen",
        taskOverviewTitle: "Aufgaben Übersicht",
        weeklyOverviewTitle: "Wöchentliche Übersicht",

        // Self Assessment Sheet - pages/self_assessment/sheet/[id].tsx
        missingActivity: "Fehlende Lernaktivität",
        loadingPage: "Laden...",
        currentTimeTracking: "Aktuelle Zeiterfassung für",
        activity: "Aktivität",
        status: "Status",
        noSelfAssessment: "Bisher keine Selbsteinschätzung angegeben.",
        changeAssessment: "Einschätzung ändern",
        durationPlaceholder: "Dauer in Minuten",
        totalTimeNeeded: "Insgesamt benötigte Zeit:",
        minutes: "Minuten",
        addMoreTime: "Weitere Zeiten ergänzen",
        enterTimeManually: "Zeit manuell eintragen",
        noActivityYet: "Bisher keine Lernaktivität vorhanden.",
        dataSubmittedSuccess: "Die Daten wurden erfolgreich übermittelt.",
        pleaseEnterValidDuration:
            "Bitte eine gültige Dauer in Minuten eingeben.",
        noTaskFound: "Keine Aufgabe gefunden.",

        // Timer - utils/timer.tsx
        startTask: "Starte eine Aufgabe!",
        timerWarning:
            "Der Timer läuft noch! Möchten Sie die Zeitmessung wirklich beenden? Ungespeicherte Zeit kann verloren gehen.",

        // Mood Barometer - utils/moodBarometer.tsx
        moodQuestion:
            "Wie würdest du deine Leistung bei dieser Aktivität einschätzen?",
        moodThoughtsPlaceholder: "Teile deine Gedanken hierzu ...",
        moodSavedSuccess: "Eingabe erfolgreich gespeichert.",
        moodTop: "top",
        moodNormal: "normal",
        moodBad: "miserabel",
        moodPerfect: "perfekt",
        moodGood: "gut",
        moodPoor: "schlecht",
        moodNeutral: "neutral",
        moodMeaningPerfect: "Sehr gut / Alles klar",
        moodMeaningGood: "Gut",
        moodMeaningNormal: "Befriedigend / Einige Herausforderungen",
        moodMeaningPoor: "Ausreichend / Großteil geschafft",
        moodMeaningBad: "Durchgefallen / Das meiste nicht geschafft",

        // Sheet Overview - utils/sheetOverview.tsx
        overview: "Übersicht",
        unitLogs: "logs",
        unitMinutes: "minutes",
        unitExercises: "exercises",
        unitSheets: "sheets",
        perActivity: "/ Aktivität",

        // Timeline - utils/timeline.tsx
        perDay: "/ Tag (Letzte sieben Tage)",

        // Under Construction - pages/under_construction/index.tsx
        comingSoon: "Kommt bald!",
        comingSoonDesc:
            "An dieser Stelle wird in Kürze eine neue Funktion für Sie bereitstehen.",
        comingSoonHint: "Lassen Sie sich überraschen.",

        // Badges - pages/user/badges.tsx
        loadingBadges: "Lade Badges...",
        yourBadges: "Deine Badges",
        noBadgesUnlocked: "Du hast noch keine Badges freigeschaltet.",

        // ========================================
        // LEHRENDEN SICHT
        // ========================================

        // Tutor Navbar - components/main-nav.tsx
        labelhomeTutor: "Home",
        labeltasksTutor: "Vorschläge zur Überarbeitung",
        labelresultsTutor: "Ergebnisse",

        // Tutor Dashboard - pages/index.tsx
        lastSurveyResults: "Letzte Umfrage-Ergebnisse",
        viewLastResults: "Statistiken und Diagramme einsehen",
        revision: "Überarbeitung",
        revisionDesc: "Vorschläge für neue Features",
        results: "Ergebnisse",

        // Tutor Dashboard - pages/tutor/index.tsx
        studentQuestions: "Aktuelle Fragen Ihrer Studierenden",
        noQuestions: "Momentan liegen keine Fragen vor.",
        createdAt: "Erstellt am",
        tutorTitle: "Tutor-Management Übersicht",
        tutorTitleDesc:
            "Verwalten Sie Ihre aktiven Umfragen und werten Sie die Ergebnisse Ihrer Studierenden aus.",
        analyzingResults: "Analysiere Datenbank und lade Ergebnisse...",
        surveyResults: "Umfrageergebnisse",
        noSurveysFound:
            "Es konnten keine aktiven Umfragen oder Ergebnisse für Ihren Account gefunden werden.",
        backToTutorArea: "Zurück zum Tutor-Bereich",
        surveyResultsAnalysis: "Analyse der Umfrageergebnisse",
        totalResponses: "Antworten insgesamt:",
        quantitativeAnalysis: "Quantitative Analyse",
        averageValue: "Durchschnittswert:",
        frequencyDistribution: "Häufigkeitsverteilung der Antworten",
        textResponses: "Freitextantworten",
        noDataForQuestion: "Keine verwertbaren Daten für diese Frage.",
        printResults: "Gesamtergebnisse als Bericht drucken (PDF)",
        basisForPercent: "Basis für 100% (N):",
        responses: "Antworten",

        // ========================================
        // TEACH / LEHRENDEN-VERWALTUNG
        // ========================================

        // Teach Index - pages/teach/index.tsx
        assessYourTeaching: "Assess your Teaching!",
        courses: "Courses",
        noCoursesYet: "No courses yet.",
        sheets: "Sheets",
        noSheetsYet: "No sheets yet.",
        createCourse: "Create Course",
        addSheet: "Add Sheet",

        // Create Course - pages/teach/create_course/index.tsx
        createCourseTitle: "Create a Course...",
        courseTitle: "Course Title",
        courseDescription: "Course Description",

        // Create Sheet - pages/teach/create_sheet/index.tsx
        addExerciseSheet: "Add Exercise Sheet...",
        sheetTitle: "Sheet Title",
        createSheet: "Create Sheet",
        chooseACourse: "Choose a course",
        choose: "choose",
        update: "update",

        // Create Exercise - pages/teach/create_exercise/[sheet_id].tsx
        createExerciseIn: "Create an Exercise in sheet",
        exerciseTitle: "Exercise Title",
        exerciseDescription: "Exercise Description",
        solutionHint: "Solution / Hint",
        createExercise: "Create Exercise",
        backToSheet: "Back to Sheet",
        backToSheetEllipsis: "Back to sheet ...",

        // Sheet Detail - pages/teach/sheet/[id].tsx
        exercises: "Exercises",
        title: "Title",
        description: "Description",
        solution: "Solution",
        noExercisesYet: "No exercises yet.",
        addExercise: "Add Exercise",
        sheetDoesNotExist: "Sheet does not exist",
    },

    EN: {
        // ========================================
        // GENERAL
        // ========================================
        titelTool: "PAOLA - DEVELOPMENT Environment",
        start: "Start",
        back: "Back",
        save: "Save",
        cancel: "Cancel",
        confirm: "Confirm",
        delete: "Delete",
        loading: "Loading...",
        error: "Error",
        success: "Success",

        // ========================================
        // STUDENT VIEW
        // ========================================

        // Home Page - pages/index.tsx
        loadingDashboard: "Loading dashboard...",
        welcome: "Welcome back",
        tasks: "Tasks of the current week",
        tasksDesc:
            "Here you can find an overview of current activities. Log your study activities to get an overview.",
        tasksInput: "log",

        // MainNav Bar - components/main-nav.tsx
        labelhome: "Home",
        labelquestions: "Open Questions",
        labellearningTime: "Study Time",
        labelanalysis: "Analytics",

        // SurveyList - components/survey-list.tsx
        noSurveys: "No surveys available.",
        learningGoalLoading: "Loading learning goals...",
        learningGoalTitle: "Your saved learning goal",
        learningGoalNew: "Set new learning goal",

        // Input QR Code - pages/input_qr/index.tsx
        inputQRTitle: "QR Code Survey",
        inputQRDesc: "Scan the QR code or enter the provided code.",
        inputCQRcode: "Enter code",
        inputQRHeader: "Please scan QR code or enter code:",
        inputQRPlaceholder: "Enter 6-digit code",
        inputQRValidating: "Validating code...",
        inputQRContinue: "Continue",
        inputQRInvalid: "Invalid code",
        inputQRError: "Error validating the code",
        inputQRRequired: "Please enter a 6-digit code",

        // TasksPage - pages/tasks/index.tsx & components/taskmanager.tsx
        tasksPageTitle: "Open Questions & Topics",
        tasksPageDesc1:
            "Note unclear topics and open questions as a reminder for yourself.",
        tasksPageDesc2:
            "Note: Private entries are only visible to you, while public entries can also be viewed by your instructors and tutors.",
        labelquestionsDesc:
            "Note unclear topics and open questions as a reminder for yourself.",
        taksLoading: "Loading tasks...",
        currentTasksOpen: "Current Open Tasks",
        noCurrentTasks: "There are currently no open tasks.",
        createAt: "Created at",
        addTasksPlaceholder: "Add new open question or topic...",
        addTaskButton: "Add Task",
        markComplete: "Mark as complete",
        deleteTask: "Delete task",
        taskArchiveTitle: "Archived and Older Tasks",
        noArchivedTasks: "No archived tasks available.",
        loeschen: "delete",
        bestaetigen: "confirm",
        abbruch: "cancel",
        taskPrivate: "Private",
        taskPublic: "Public",
        taskErrorPrefix: "Error: ",

        // Survey Page - pages/survey/index.tsx
        surveyLoading: "Survey is still loading...",
        surveyThankYou:
            "Thank you for participating!\nThe results have been successfully submitted.",
        surveyError: "An error occurred. Please try again later.",

        // Self Assessment Overview - pages/self_assessment/index.tsx
        dashboardTitle: "Dashboard - Paola",
        showWeeklyOverview: "Show weekly overview",
        showActivityOverview: "Show activity overview",
        taskOverviewTitle: "Task Overview",
        weeklyOverviewTitle: "Weekly Overview",

        // Self Assessment Sheet - pages/self_assessment/sheet/[id].tsx
        missingActivity: "Missing learning activity",
        loadingPage: "Loading...",
        currentTimeTracking: "Current time tracking for",
        activity: "Activity",
        status: "Status",
        noSelfAssessment: "No self-assessment provided yet.",
        changeAssessment: "Change assessment",
        durationPlaceholder: "Duration in minutes",
        totalTimeNeeded: "Total time needed:",
        minutes: "Minutes",
        addMoreTime: "Add more time",
        enterTimeManually: "Enter time manually",
        noActivityYet: "No learning activity yet.",
        dataSubmittedSuccess: "Data has been successfully submitted.",
        pleaseEnterValidDuration: "Please enter a valid duration in minutes.",
        noTaskFound: "No task found.",

        // Timer - utils/timer.tsx
        startTask: "Start a task!",
        timerWarning:
            "The timer is still running! Do you really want to end the time tracking? Unsaved time may be lost.",

        // Mood Barometer - utils/moodBarometer.tsx
        moodQuestion: "How would you rate your performance on this activity?",
        moodThoughtsPlaceholder: "Share your thoughts on this...",
        moodSavedSuccess: "Entry saved successfully.",
        moodTop: "top",
        moodNormal: "normal",
        moodBad: "terrible",
        moodPerfect: "perfect",
        moodGood: "good",
        moodPoor: "poor",
        moodNeutral: "neutral",
        moodMeaningPerfect: "Very good / All clear",
        moodMeaningGood: "Good",
        moodMeaningNormal: "Satisfactory / Some challenges",
        moodMeaningPoor: "Sufficient / Mostly completed",
        moodMeaningBad: "Failed / Most not completed",

        // Sheet Overview - utils/sheetOverview.tsx
        overview: "Overview",
        unitLogs: "logs",
        unitMinutes: "minutes",
        unitExercises: "exercises",
        unitSheets: "sheets",
        perActivity: "/ Activity",

        // Timeline - utils/timeline.tsx
        perDay: "/ Day (Last seven days)",

        // Under Construction - pages/under_construction/index.tsx
        comingSoon: "Coming soon!",
        comingSoonDesc: "A new feature will be available here shortly.",
        comingSoonHint: "Stay tuned.",

        // Badges - pages/user/badges.tsx
        loadingBadges: "Loading badges...",
        yourBadges: "Your Badges",
        noBadgesUnlocked: "You haven't unlocked any badges yet.",

        // ========================================
        // TUTOR VIEW
        // ========================================

        // Tutor Navbar - components/main-nav.tsx
        labelhomeTutor: "Home",
        labeltasksTutor: "Revision Suggestions",
        labelresultsTutor: "Results",

        // Tutor Dashboard - pages/index.tsx
        lastSurveyResults: "Latest Survey Results",
        viewLastResults: "View statistics and charts",
        revision: "Revision",
        revisionDesc: "Suggestions for new features",
        results: "Results",

        // Tutor Dashboard - pages/tutor/index.tsx
        studentQuestions: "Current Student Questions",
        noQuestions: "No questions available at the moment.",
        createdAt: "Created at",
        tutorTitle: "Tutor Management Overview",
        tutorTitleDesc:
            "Manage your active surveys and evaluate the results of your students.",
        analyzingResults: "Analyzing database and loading results...",
        surveyResults: "Survey Results",
        noSurveysFound:
            "No active surveys or results could be found for your account.",
        backToTutorArea: "Back to Tutor Area",
        surveyResultsAnalysis: "Survey Results Analysis",
        totalResponses: "Total responses:",
        quantitativeAnalysis: "Quantitative Analysis",
        averageValue: "Average value:",
        frequencyDistribution: "Frequency distribution of responses",
        textResponses: "Text responses",
        noDataForQuestion: "No usable data for this question.",
        printResults: "Print complete results as report (PDF)",
        basisForPercent: "Basis for 100% (N):",
        responses: "responses",

        // ========================================
        // TEACH / INSTRUCTOR MANAGEMENT
        // ========================================

        // Teach Index - pages/teach/index.tsx
        assessYourTeaching: "Assess your Teaching!",
        courses: "Courses",
        noCoursesYet: "No courses yet.",
        sheets: "Sheets",
        noSheetsYet: "No sheets yet.",
        createCourse: "Create Course",
        addSheet: "Add Sheet",

        // Create Course - pages/teach/create_course/index.tsx
        createCourseTitle: "Create a Course...",
        courseTitle: "Course Title",
        courseDescription: "Course Description",

        // Create Sheet - pages/teach/create_sheet/index.tsx
        addExerciseSheet: "Add Exercise Sheet...",
        sheetTitle: "Sheet Title",
        createSheet: "Create Sheet",
        chooseACourse: "Choose a course",
        choose: "choose",
        update: "update",

        // Create Exercise - pages/teach/create_exercise/[sheet_id].tsx
        createExerciseIn: "Create an Exercise in sheet",
        exerciseTitle: "Exercise Title",
        exerciseDescription: "Exercise Description",
        solutionHint: "Solution / Hint",
        createExercise: "Create Exercise",
        backToSheet: "Back to Sheet",
        backToSheetEllipsis: "Back to sheet ...",

        // Sheet Detail - pages/teach/sheet/[id].tsx
        exercises: "Exercises",
        title: "Title",
        description: "Description",
        solution: "Solution",
        noExercisesYet: "No exercises yet.",
        addExercise: "Add Exercise",
        sheetDoesNotExist: "Sheet does not exist",
    },
};
