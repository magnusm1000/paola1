'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// --- Hilfs-Komponente für das Balkendiagramm (reines CSS/HTML) ---
interface BarChartProps {
    distribution: Record<string, number>;
    totalResponses: number; // Gesamtanzahl der Befragten (N)
    title: string;
}

// Eine einfache Komponente, um eine Häufigkeitsverteilung darzustellen
const SimpleBarChart: React.FC<BarChartProps> = ({ distribution, totalResponses, title }) => {
    const sortedKeys = Object.keys(distribution).sort((a, b) => {
        // Logik zum Sortieren (numerisch, falls möglich)
        const numA = parseFloat(a);
        const numB = parseFloat(b);
        if (!isNaN(numA) && !isNaN(numB)) {
            return numA - numB;
        }
        return a.localeCompare(b);
    });
    
    // Vermeide Division durch Null
    const scaleFactor = totalResponses > 0 ? totalResponses : 1; 

    return (
        <div className="p-4 border rounded-lg bg-white">
            <h4 className="font-semibold text-gray-700 mb-3">{title}</h4>
            <div className="flex flex-col space-y-2">
                {sortedKeys.map((key) => {
                    const count = distribution[key];
                    
                    // BERECHNUNG: Skaliere nach totalResponses (N)
                    const percentage = (count / scaleFactor) * 100; 
//console.log(`Frage: ${title}, Option: ${key}, Count: ${count}, Percentage: ${percentage.toFixed(2)}%`);
 //console.log("width:!", `${percentage}%`);
                    return (
                      <div key={key} className="flex items-center text-sm">
        <div className="w-12 font-medium text-right pr-2 text-gray-600">
            {key + " (" + count + ")"  }
        </div>
                            
                            {/* Balken Container */}
                        <div className="flex-1 h-5 bg-gray-200 rounded-sm overflow-hidden relative">
                                
          <div 
    style={{ width: `${percentage}%` }} 
    className="h-full mt-auto mood-neutral transition-all duration-500 flex items-center justify-center"
>
                {/* Text nur anzeigen, wenn Platz reicht */}
                {percentage > 5 && (
                    <span className="text-xs text-white font-bold whitespace-nowrap">
                         ({percentage.toFixed(1)}%)
                    </span>
                )}
            </div>
            
            {/* Text außerhalb für kurze Balken */}
            {percentage <= 5 && percentage > 0 && (
                <span className="text-xs text-gray-600 absolute right-0 ml-1 translate-x-full">
                    {count} ({percentage.toFixed(0)}%)
                </span>
            )}
        </div>
    </div>
);
                })}
            </div>
            {/* Legende */}
            <div className="text-xs text-gray-400 mt-2 text-right">
                Basis für 100% (N): {totalResponses} Antworten
            </div>
        </div>
    );
};

// --- Haupt-Datenstrukturen und Komponente (unverändert) ---

interface QuestionResult {
    questionName: string;
    questionText: string;
    type: 'rating' | 'choice' | 'text';
    totalResponses: number;
    numericData?: {
        average: number;
        distribution: Record<string, number>;
    };
    textData?: string[];
}

type SurveyResultsSummary = QuestionResult[];



export default function SurveyResultsPage() {
    const router = useRouter();
    const [results, setResults] = useState<SurveyResultsSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [surveyId, setSurveyId] = useState<number | null>(null);

useEffect(() => {
        async function fetchInitialId() {
            try {
                // Diese API haben wir gerade erstellt
                const response = await fetch('/paola/api/survey/last_active_survey');
                const data = await response.json();
                
                if (data.surveyId) {
                    setSurveyId(data.surveyId);
                } else {
                    setLoading(false); // Keine Umfrage gefunden
                }
            } catch (error) {
                console.error("Fehler beim Finden der letzten Umfrage:", error);
                setLoading(false);
            }
        }
        fetchInitialId();
    }, []);

    // Datenabruf vom Backend (unverändert)
    useEffect(() => {
        if (surveyId === null) return;
        const fetchResults = async () => {
            setLoading(true);
            try {
                // ANPASSEN: Pfad zu Ihrer API-Route (die die Daten aus MariaDB aufbereitet)
                const res = await fetch(`/paola/api/tutor/survey_dashboard?surveyId=${surveyId}`);
                if (!res.ok) throw new Error('Fehler beim Laden der Ergebnisse.');
                
                const data: SurveyResultsSummary = await res.json();
                setResults(data);
            } catch (error) {
                console.error('Fehler beim Abrufen der Umfrageergebnisse:', error);
                setResults([]);
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, [surveyId]);

    // Platzhalter für UI-Komponenten (falls Sie keine Bibliothek wie Shadcn/UI verwenden)
    const Card: React.FC<React.PropsWithChildren<{ title: string; className?: string }>> = ({ children, title, className }) => (
        <div className={`border rounded-lg shadow-md p-6 ${className}`}>
            <h2 className="text-xl font-bold mb-3">{title}</h2>
            {children}
        </div>
    );

    // --- Rendering ---

   if (loading) {
        return (
            <div className="p-8 text-center">
                <p className="text-lg italic text-gray-500">Analysiere Datenbank und lade Ergebnisse...</p>
            </div>
        );
    }
    
    if (!surveyId || !results || results.length === 0) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold mb-4">Umfrageergebnisse</h1>
                <p>Es konnten keine aktiven Umfragen oder Ergebnisse für Ihren Account gefunden werden.</p>
                <button 
                    onClick={() => router.push('/')} 
                    className="mt-4 p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                    Zurück zum Tutor-Bereich
                </button>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-4xl font-extrabold mb-8 text-center">
                Analyse der Umfrageergebnisse (ID: {surveyId})
            </h1>
            
            <div className="space-y-12">
                {results.map((result) => (
                    <Card key={result.questionName} title={result.questionText}>
                        <div className="mb-4 text-sm text-gray-600">
                            Antworten insgesamt: {result.totalResponses}
                        </div>
                        
                        {/* --- 1. Darstellung für Zahlenwerte/Auswahl (Rating, Choice) --- */}
                        {(result.type === 'rating' || result.type === 'choice') && result.numericData && (
                            <div className="space-y-6">
                                <h3 className="text-xl font-semibold border-b pb-2">Quantitative Analyse</h3>
                                <p className="text-lg font-bold">
                                    Durchschnittswert: <span className="text-blue-600 text-2xl">{result.numericData.average.toFixed(2)}</span>
                                </p>

                                {Object.keys(result.numericData.distribution).length > 0 && (
                                    <SimpleBarChart 
                                        title="Häufigkeitsverteilung der Antworten"
                                        distribution={result.numericData.distribution}
                                        totalResponses={result.totalResponses}  
                                    />
                                )}
                            </div>
                        )}

                        {/* --- 2. Darstellung für Freitext (Text) --- */}
                        {result.type === 'text' && result.textData && result.textData.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-xl font-semibold border-b pb-2 mb-4">Freitextantworten ({result.textData.length})</h3>
                                <ul className="list-none space-y-3 max-h-96 overflow-y-auto p-4 bg-gray-50 border rounded-lg">
                                    {result.textData.map((text, index) => (
                                        <li key={index} className="text-base leading-relaxed p-2 border-b last:border-b-0">
                                            <span className="font-medium text-gray-700 mr-2">#{index + 1}:</span>
                                            <p className="italic inline">"{text}"</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                        {/* --- 3. Fallback --- */}
                        {result.totalResponses === 0 && (
                            <p className="text-gray-500 italic mt-4">Keine verwertbaren Daten für diese Frage.</p>
                        )}
                    </Card>
                ))}
            </div>
            
            <div className="mt-12 text-center">
                <button 
                    onClick={() => window.print()} 
                    className="p-3 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
                >
                    Gesamtergebnisse als Bericht drucken (PDF)
                </button>
            </div>
        </div>
    );
}