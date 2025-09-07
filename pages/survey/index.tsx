// pages/survey/index.tsx
// import 'survey-core/defaultV2.min.css'; // Stellt modernes Styling bereit
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback } from 'react';

// Das JSON-Objekt, das Ihre Umfrage definiert.
// Hier können Sie ganz einfach Fragen hinzufügen, ändern oder entfernen.
const surveyJson = {
  title: "Feedback zur Anwendung",
  description: "Bitte nehmen Sie sich einen Moment Zeit, um uns Ihre Meinung mitzuteilen. Ihr Feedback hilft uns, die Anwendung zu verbessern.",
  pages: [
    {
      name: "page1",
      elements: [
        {
          type: "radiogroup",
          name: "familiarity-nextjs",
          title: "Wie vertraut sind Sie mit Next.js?",
          choices: ["Anfänger", "Fortgeschritten", "Experte"],
          isRequired: true
        },
        {
          type: "checkbox",
          name: "used-frameworks",
          title: "Welche der folgenden Frontend-Frameworks haben Sie bereits verwendet? (Mehrfachauswahl möglich)",
          choices: ["React", "Angular", "Vue.js", "Svelte", "Keines davon"],
          hasNone: true // Fügt eine "Keines davon"-Option hinzu
        }
      ]
    },
    {
      name: "page2",
      elements: [
        {
          type: "comment",
          name: "feedback-freitext",
          title: "Was gefällt Ihnen an dieser Anwendung besonders gut oder was könnten wir verbessern?",
          placeholder: "Schreiben Sie hier Ihr Feedback..."
        },
        {
            type: "rating",
            name: "usability-rating",
            title: "Wie bewerten Sie die allgemeine Benutzerfreundlichkeit?",
            rateMin: 1,
            rateMax: 5,
            minRateDescription: "Schlecht",
            maxRateDescription: "Sehr gut"
        }
      ]
    }
  ],
  showQuestionNumbers: "off",
  pageNextText: "Weiter",
  pagePrevText: "Zurück",
  completeText: "Umfrage abschließen"
};

function SurveyPage() {
  const survey = new Model(surveyJson);

  // Diese Funktion wird aufgerufen, wenn die Umfrage abgeschlossen ist.
  const handleSurveyComplete = useCallback(async (sender: any) => {
    console.log("Survey results: ", sender.data);
    
    // Hier senden Sie die Daten an Ihr Backend
    try {
        const response = await fetch('/api/survey/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(sender.data),
        });
        const result = await response.json();
        console.log('API Response:', result);
        alert("Vielen Dank für Ihr Feedback!\nDie Ergebnisse wurden erfolgreich übermittelt.");

    } catch (error) {
        console.error("Fehler beim Senden der Umfragedaten:", error);
        alert("Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.");
    }
  }, []);

  survey.onComplete.add(handleSurveyComplete);

  return <Survey model={survey} />;
}

export default SurveyPage;
