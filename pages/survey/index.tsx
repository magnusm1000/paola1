// pages/survey/index.tsx
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';

function SurveyPage() {
    const [surveyModel, setSurveyModel] = useState<Model | null>(null);
    const router = useRouter();
    
    useEffect(() => {
        const fetchSurvey = async () => {
            try {
                // API-Route aufrufen, um die Umfragedaten zu laden
                const response = await fetch('/api/survey/questions');
                
                // === HIER IST DIE WICHTIGSTE KORREKTUR ===
                // Holen Sie sich das gesamte JSON-Objekt
                const surveyJson = await response.json();
                
                // Wir verwenden das JSON-Objekt direkt, da die API bereits das
                // korrekte SurveyJS-Format zurückgibt.
                const survey = new Model(surveyJson);
                // === ENDE DER KORREKTUR ===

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
            
            router.push('/');
            
        } catch (error) {
            console.error("Fehler beim Senden der Umfragedaten:", error);
            alert("Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.");
        }
    }, [router]);

    useEffect(() => {
        if (surveyModel) {
            surveyModel.onComplete.add(handleSurveyComplete);
        }
    }, [surveyModel, handleSurveyComplete]);

    if (!surveyModel) {
        <div className="spinner-border"></div>
        return <div>Umfrage wird noch geladen...</div>;
    }

    return <Survey model={surveyModel} />;
}

export default SurveyPage;