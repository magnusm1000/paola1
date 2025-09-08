// pages/survey/index.tsx
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';

function SurveyPage() {
    const [surveyModel, setSurveyModel] = useState<Model | null>(null);

    useEffect(() => {
        const fetchSurvey = async () => {
            try {
                // API-Route aufrufen, um die Umfragedaten zu laden
                const response = await fetch('/api/survey/questions');
                const { title, description, questions } = await response.json();

                // Jede Frage in ein eigenes Seiten-Objekt umwandeln
                const surveyPages = questions.map((question: any, index: number) => ({
                    name: `page${index + 1}`,
                    elements: [question]
                }));

                // Das vollständige Umfrage-JSON-Objekt neu erstellen
                const surveyJson = {
                    title: title || "Umfrage",
                    description: description || "",
                    pages: surveyPages,
                    showQuestionNumbers: "off",
                    pageNextText: "Weiter",
                    pagePrevText: "Zurück",
                    completeText: "Umfrage abschließen"
                };

                // Ein neues Survey-Modell mit den umgewandelten Daten erstellen
                const survey = new Model(surveyJson);
                setSurveyModel(survey);
            } catch (error) {
                console.error("Fehler beim Laden der Umfrage:", error);
            }
        };

        fetchSurvey();
    }, []);

    const handleSurveyComplete = useCallback(async (sender: any) => {
        console.log("Survey results: ", sender.data);

        try {
            const response = await fetch('/api/survey/submit/', {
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

    useEffect(() => {
        if (surveyModel) {
            surveyModel.onComplete.add(handleSurveyComplete);
        }
    }, [surveyModel, handleSurveyComplete]);

    if (!surveyModel) {
        return <div>Umfrage wird noch geladen...</div>;
    }

    return <Survey model={surveyModel} />;
}

export default SurveyPage;