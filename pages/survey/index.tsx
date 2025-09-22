// pages/survey/index.tsx
import { Model } from 'survey-core';
//import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import dynamic from 'next/dynamic';
const SurveyComponent = dynamic(() => import("../components/Survey"), { ssr: false });
const Survey = dynamic(() => import('survey-react-ui').then((mod) => mod.Survey), { ssr: false });

function SurveyPage() {
    const [surveyModel, setSurveyModel] = useState<Model | null>(null);
    const [isSurveyComponentValid, setIsSurveyComponentValid] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const fetchSurvey = async () => {
            try {
                const response = await fetch('/api/survey/questions');
                const surveyJson = await response.json();
                const survey = new Model(surveyJson);
                setSurveyModel(survey);
            } catch (error) {
                console.error("Fehler beim Laden der Umfrage:", error);
            }
        };

        if (isSurveyComponentValid) {
            fetchSurvey();
        }
    }, [isSurveyComponentValid]);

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

    if (!isSurveyComponentValid) {
        return (
            <Layout>
                <div className="mt-6">
                    <SurveyComponent onValidation={(isValid: boolean) => setIsSurveyComponentValid(isValid)} />
                </div>
            </Layout>
        );
    }

    if (!surveyModel) {
        return (
            <Layout>
                <div className="mt-6">Umfrage wird noch geladen...</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="mt-6">
                <Survey model={surveyModel} />
            </div>
        </Layout>
    );
}

export default SurveyPage;