'use client';

import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import dynamic from 'next/dynamic';

const SurveyComponent = dynamic(() => import("../../components/Survey"), { ssr: false });

function SurveyPage() {
    const [surveyModel, setSurveyModel] = useState<Model | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchSurvey = async () => {
            try {
                const response = await fetch(`/paola/api/survey/questions`, {
 method: 'GET',
  credentials: 'include',
});
                const surveyJson = await response.json();
                setSurveyModel(new Model(surveyJson));
                console.log("Umfrage geladen:", surveyJson);
            } catch (error) {
                console.error("Fehler beim Laden der Umfrage:", error);
            }
        };

        fetchSurvey();
    }, []);

    const handleSurveyComplete = useCallback(async (sender: any) => {
        try {
            const response = await fetch(`/paola/api/survey/submit/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(sender.data),
                credentials: 'include',
            });
            await response.json();
            alert("Vielen Dank für die Teilnahme!\nDie Ergebnisse wurden erfolgreich übermittelt.");
            router.push('/');
        } catch (error) {
            console.error("Fehler beim Senden der Umfragedaten:", error);
            alert("Ein Fehler ist aufgetreten. Bitte später erneut versuchen.");
        }
    }, [router]);

    useEffect(() => {
        if (surveyModel) surveyModel.onComplete.add(handleSurveyComplete);
    }, [surveyModel, handleSurveyComplete]);

    if (!surveyModel) {
        return (
            <Layout>
                <div className="container w-50%">Umfrage wird noch geladen...</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="container">
                <Survey model={surveyModel} />
            </div>
        </Layout>
    );
}

export default SurveyPage;

// pages/survey/index.tsx
/*
import { Model, SurveyModel } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import dynamic from 'next/dynamic';
const SurveyComponent = dynamic(() => import("../../components/Survey"), { ssr: false });

function SurveyPage() {
    const [surveyModel, setSurveyModel] = useState<Model | null>(null);
    const [isSurveyComponentValid, setIsSurveyComponentValid] = useState(false);
    const router = useRouter();
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;//process.env.NEXT_PUBLIC_ROOT_URL
    console.log("Root URL", rootURL)
    useEffect(() => {
        const fetchSurvey = async () => {
            try {
                const response = await fetch(`/paola/api/survey/questions`);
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
            const response = await fetch(`/paola/api/survey/submit/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(sender.data),
            });
            const result = await response.json();
            console.log('API Response:', result);
            alert("Vielen Dank für die Teilnahme!\nDie Ergebnisse wurden erfolgreich übermittelt.");

            router.push('/');
        } catch (error) {
            console.error("Fehler beim Senden der Umfragedaten:", error);
            alert("Ein Fehler ist aufgetreten. Bitte später erneut versuchen.");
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
                <div className="container w-50%">Umfrage wird noch geladen...</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="container">
                <Survey model={surveyModel} />
            </div>
        </Layout>
    );
}

export default SurveyPage;*/