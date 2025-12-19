'use client';

import React, { useEffect } from 'react'; // useEffect importieren
import { useRouter, useSearchParams } from 'next/navigation'; // useSearchParams importieren
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
//import { Toast } from '../components/ui/toast';

// Konstante für den localStorage-Schlüssel
const CODE_STORAGE_KEY = 'survey_code';

export default function InputPage() {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
    const router = useRouter();
    const searchParams = useSearchParams(); // ⬅️ NEU: Hook zum Auslesen der URL-Parameter
    const [code, setCode] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false); // NEU: Status zur Vermeidung doppelter Submits
    
    // 1. Validierungs- und Weiterleitungslogik in einer separaten Funktion
    const validateAndRedirect = async (validationCode: string) => {
        if (validationCode.length !== 6) {
            alert({ title: 'Bitte 6-stelligen Code eingeben', variant: 'destructive' });
            return;
        }

        if (isSubmitting) return; // Doppelten Submit verhindern
        setIsSubmitting(true);

        try {
            // Beachte den URL-Pfad: /paola/api/survey/validate_code
            const res = await fetch(`/paola/api/survey/validate_code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: validationCode }),
            });

            const data = await res.json();
            console.log("Response from validate_code API:", data);
            
            if (data.valid) {
                // Keine alert() für erfolgreiche Weiterleitung
                localStorage.setItem(CODE_STORAGE_KEY, validationCode);
                router.push(`/survey/${data.surveyId}`);
            } else {
                alert("Ungültiger Code");
            }
        } catch (err) {
            console.error(err);
            alert("Fehler beim Prüfen des Codes");
        } finally {
            setIsSubmitting(false);
        }
    };


    // 2. useEffect zum Prüfen des URL-Parameters
    useEffect(() => {
        const urlCode = searchParams.get('code');
        
        if (urlCode && urlCode.length === 6 && /^\d{6}$/.test(urlCode)) {
            // Setze den Code in das Eingabefeld (optional, aber gut zur Anzeige)
            setCode(urlCode); 
            
            // Starte die Validierung sofort
            validateAndRedirect(urlCode);
        }
    }, [searchParams, router]); // Dependency Array: Läuft beim ersten Rendern und bei URL-Änderung


    // 3. handleSubmit verwendet nun die zentrale Logik
    const handleSubmit = () => {
        // validateAndRedirect verwendet den Code aus dem State, falls er nicht aus der URL kam
        validateAndRedirect(code); 
    };

    return (
        <div className="container w-full flex-col">
            <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
                
                <h1 className="text-lg font-semibold md:text-xl">Bitte QR-Code scannen oder Code eingeben:</h1>
            </header>

            <main className=" flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
                <div className="mx-auto grid w-full max-w-lg gap-6">
                
                <Input className='w-full sm:w-48'
                    id="survey-code"
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    placeholder="6-stelligen Code eingeben"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={isSubmitting} // Eingabefeld während der Übermittlung sperren
                />
                
                
                <Button 
                    onClick={handleSubmit} 
                    className=" card w-full sm:w-auto" 
                    variant="outline"
                    disabled={isSubmitting || code.length !== 6} // Button sperren, wenn ungültiger Code oder am Senden
                >
                    {isSubmitting ? 'Prüfe Code...' : 'Weiter'}
                </Button>
                
                
                </div>
            </main>
        </div>
    );
}

/*
  <Button
               onClick={() => router.back()}
          variant="outline" >
          zurück
        </Button>




  return (
    <div className="container w-full flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-semibold md:text-xl">Dateneingabe</h1>
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-lg gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Teilnehmen</CardTitle>
              <CardDescription>
                Scannen Sie einen QR-Code oder geben Sie einen Code ein, um teilzunehmen.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              {!showQrScanner && (
                <Button
                  variant="outline"
                  size="lg"
                  className="h-24 flex-col"
                  onClick={handleScanClick}
                >
                  <Camera className="mb-2 h-8 w-8" />
                  QR-Code lesen
                </Button>
              )}

              {showQrScanner && (
                <div className="space-y-4">
                  <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
                    <video
                      ref={videoRef}
                      className="h-full w-full object-cover"
                      autoPlay
                      muted
                      playsInline
                    />
                    {hasCameraPermission === false && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <p className="text-center text-white">
                          Kamerazugriff nicht möglich.
                        </p>
                      </div>
                    )}
                  </div>
                  {hasCameraPermission === false && (
                    <Alert variant="destructive">
                      <AlertTitle>Kamerazugriff erforderlich</AlertTitle>
                      <AlertDescription>
                        Bitte erlauben Sie den Kamerazugriff, um diese Funktion zu nutzen.
                      </AlertDescription>
                    </Alert>
                  )}
                  <Button
                    variant="link"
                    onClick={() => setShowQrScanner(false)}
                    className="w-full"
                  >
                    Abbrechen
                  </Button>
                </div>
              )}

              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Oder</span>
                  </div>
                </div>
                <div className="space-y-2">
                 <Input
  id="survey-code"
  type="tel"               // bringt Nummernfeld auf Mobilgeräten
  inputMode="numeric"      // nur Zahlen-Eingabe
  pattern="[0-9]*"         // Regex: nur Ziffern
  maxLength={6}            // max. 6 Zeichen
  placeholder="6-stelligen Code eingeben"
/>
                </div>
                <Button className="w-full sm:w-48">Weiter</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
*/