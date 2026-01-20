export type Language = 'DE' | 'EN';

export const translations = {
  DE: {
    // allgemeines
    titelTool: "PAOLA - Entwicklungsumgebung",
    start: "Starten",
// ----------Studierenden Sicht--------
    // Home Seite - pages/index.tsx
    loadingDashboard: "Lade Dashboard...",
    welcome: "Willkommen zurück",
    tasks: "Aufgaben der aktuellen Woche",
    tasksDesc: "Hier finden Sie einen Überblick über aktuelle Aktivitäten. Notieren Sie ihre Lernaktivitäten, um einen Überblick zu erhalten.",
    tasksInput: "eintragen",
    activityTitle : "Lernaktivitäten Überblick",
    analysisTitle: "Diese Woche bereits erfasst",
    lastWeekTitle: "Letzte Woche",
    trendMore: "mehr",
    trendLess: "weniger",
    trendAppendage: "als letzte Woche",
    trendSame: "Gleich wie letzte Woche",
    trendMessageMore: " - weiter so!",
    trendMessageLess: " - lass dich nicht entmutigen!",
    // MainNav Bar - components/main-nav.tsx
    labelhome: "Home",
    labelquestions: "offene Fragen",
    labellearningTime: "Lernzeit",
    labelanalysis: "Analysen",
    labelhelp: "Hilfe",
    // Joyride Tour - pages/index.tsx
    tourStepNotifications: "Hier siehst du wichtige Benachrichtigungen.",
    tourStepAnalysis: "Deine Lernfortschritts-Analyse findest du hier.",
    tourStepTasks: "Hier sind deine aktuellen Aufgaben aufgelistet.",
    tourBack: "Zurück",
    tourClose: "Schließen",
    tourLast: "Fertig",
    tourNext: "Weiter",
    tourSkip: "Überspringen",
    //SurveyList - components/survey-list.tsx
    noSurveys: "Keine Umfragen verfügbar.",
    learningGoalLoading: "Lade Lernziele...",  
    learningGoalTitle: "Ihr gespeichertes Lernziel",
    learningGoalNew: "Lernziel neu setzen",  
    // Input QR Code - pages/input_qr/index.tsx
    inputQRTitle: "QR-Code Umfrage",
    inputQRDesc: "Scannen Sie den QR-code oder geben Sie den bereitgestellten Code ein.",
    labelquestionsDesc: "Notieren Sie unklare Themen und offene Frage als Erinnerung für sich.",
    inputCQRcode: "Code eingeben",
    //TasksPage - pages/tasks/index.tsx & components/taskmanager.tsx
    tasksPageTitle: "Offene Fragen & Themen",
    tasksPageDesc1: "Notieren Sie unklare Themen und offene Fragen als Erinnerung für sich.",
    tasksPageDesc2: "Hinweis: Private Einträge sind nur für Sie sichtbar, während Public-Einträge auch für Ihre Lehrenden und Tutoren einsehbar sind.",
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
    //Learning Time Page -  pages/self-assessment/index.tsx
    loeschen: "Löschen",
    bestaetigen: "Bestätigen",
    abbruch: "Abbruch",

    //Analysis Page


    // Upcoming
    learningAnalysisTitle: "Lernanalyse",
thisWeek: "Diese Woche",
lastWeek: "Letzte Woche",
noData: "keine Daten",
noAnalysisData: "Noch keine Lernzeit erfasst",
showDetails: "Details ansehen",
startTracking: "Lernzeit erfassen",


// ----------Lehrenden Sicht--------

// Tutor Navbar - components/main-nav.tsx
    labelhomeTutor: "Home",
    labeltasksTutor: "Vorschläge zur Überarbeitung",
    labelresultsTutor: "Ergebnisse",
    // Tutor Dashboard -    pages/index.tsx
    lastSurveyResults: "Letzte Umfrage-Ergebnisse",
    viewLastResults: "Statistiken und Diagramme einsehen",
    revision: "Überarbeitung",
    revisionDesc: "Vorschläge für neue Features",
    results: "Ergebnisse",
   
// Tutor Dashboard - tutor/index.tsx
    studentQuestions: "Aktuelle Fragen Ihrer Studierenden",
    noQuestions: "Momentan liegen keine Fragen vor.",
    createdAt: "Erstellt am",
    tutorTitle: "Tutor-Management Übersicht",
    tutorTitleDesc: "Verwalten Sie Ihre aktiven Umfragen und werten Sie die Ergebnisse Ihrer Studierenden aus.",
  },
  EN: {
    labelhome: "Home",
    labelquestions: "Open Questions",
    labellearningTime: "Study Time",
    labelanalysis: "Analytics",
    labelhelp: "Help",
    // Joyride Tour
    tourStepNotifications: "Here you can see important notifications.",
    tourStepAnalysis: "Your learning progress analysis can be found here.",
    tourStepTasks: "Here are your current tasks listed.",
    tourBack: "Back",
    tourClose: "Close",
    tourLast: "Finish",
    tourSkip: "Skip",
        tourNext: "Next",
    revision: "Revision",
    results: "Results",
     welcome: "Welcome back",
    tasks: "Tasks of the current week",
    tutorTitle: "Tutor Management Overview",
    lastSurveyResults: "Latest Survey Results", 
    viewLastResults: "View statistics and charts",
    revisionDesc: "Suggestions for new features",
    studentQuestions: "Current Student Questions",
    noQuestions: "No questions available at the moment.",
    createdAt: "Created at",
    tasksDesc: "Here you can find an overview of current activities. Log your study activities to get an overview.",

    activityTitle : "Study Activities Overview",
    analysisTitle: "Logged This Week",
    lastWeekTitle: "Last Week",
    trendMore: "more",
    trendLess: "less",
    trendAppendage: "than last week",
    trendSame: "Same as last week",
    trendMessageMore: " - keep it up!",
    trendMessageLess: " - don't get discouraged!",

    loadingDashboard: "Loading dashboard...",   
    titelTool: "PAOLA - DEVELOPMENT Environment",
    tutorTitleDesc: "Manage your active surveys and evaluate the results of your students.",
    labelhomeTutor: "Home",
    labeltasksTutor: "Revision Suggestions",
    labelresultsTutor: "Results",
    start: "Start",
    //SurveyList
    noSurveys: "No surveys available.",
    learningGoalLoading: "Loading learning goals...",  
    learningGoalTitle: "Your saved learning goal",
    learningGoalNew: "Set new learning goal",
    // Input QR Code
    inputQRTitle: "QR Code Survey",
    inputQRDesc: "Scan the QR code or enter the provided code.",
    labelquestionsDesc: "Note unclear topics and open questions as a reminder for yourself.",

    inputCQRcode: "Enter code",
    tasksInput: "log",
    //TasksPage
    tasksPageTitle: "Open Questions & Topics",
    tasksPageDesc1: "Note unclear topics and open questions as a reminder for yourself.",
    tasksPageDesc2: "Note: Private entries are only visible to you, while public entries can also be viewed by your instructors and tutors.",
    taksLoading: "Loading tasks...",    
    currentTasksOpen: "Current Open Tasks",
    addTaskButton: "Add Task",
    noCurrentTasks: "There are currently no open tasks.",
    createAt: "Created at",    
    addTasksPlaceholder: "Add new open question or topic...",
    markComplete: "Mark as complete",
    deleteTask: "Delete task",
    taskArchiveTitle: "Archived and Older Tasks",
    noArchivedTasks: "No archived tasks available.",   
    loeschen: "delete",
    bestaetigen: "confirm",
    abbruch: "cancel",
    
      // Upcoming
    learningAnalysisTitle: "Learning Analysis",
thisWeek: "This Week",
lastWeek: "Last Week",
noData: "no data",
noAnalysisData: "No learning time recorded yet",
showDetails: "Show details",
startTracking: "Start tracking learning time",

}
};
/*export const translations = {
  DE: {
    // Home Seite
    welcome: "Willkommen zurück",
    tasks: "Aufgaben der aktuellen Woche",
    tutorTitle: "Tutor-Management Übersicht",
    results: "Letzte Umfrage-Ergebnisse",
    revision: "Überarbeitung",
    studentQuestions: "Aktuelle Fragen Ihrer Studierenden",
    noQuestions: "Momentan liegen keine Fragen vor.",
    createdAt: "Erstellt am",
  },
  EN: {
    welcome: "Welcome back",
    tasks: "Tasks of the current week",
    tutorTitle: "Tutor Management Overview",
    results: "Latest Survey Results",
    revision: "Revision",
    studentQuestions: "Current Student Questions",
    noQuestions: "No questions available at the moment.",
    createdAt: "Created at",
  }
};*/
