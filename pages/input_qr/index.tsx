'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
//import { Toast } from '../components/ui/toast';

export default function InputPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
    //const  toast = Toast; // Pürfen des Codes ToDo

  const handleSubmit = async () => {
    if (code.length !== 6) {
      alert({ title: 'Bitte 6-stelligen Code eingeben', variant: 'destructive' });
      return;
    }

    try {
      const res = await fetch('/api/validate_code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();
console.log("Response from validate_code API:", data);
      if (data.valid) {
        alert("Code gültig");
        router.push(`/survey/${data.surveyId}`);
      } else {
        alert("Ungültiger Code");
      }
    } catch (err) {
      console.error(err);
      alert("Fehler beim Prüfen des Codes");
    }
  };

  return (
    <div className="container w-full flex-col">
      {/* Header mit Zurück-Button */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        
        <h1 className="text-lg font-semibold md:text-xl">Dateneingabe</h1>
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-8 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-lg gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Scannen Sie den QR-Code </CardTitle>
              
              <CardDescription>
                                oder              <div className="h-2"></div>
                geben Sie den 6-stelligen Umfrage-Code ein, um teilzunehmen.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              {/* Eingabefeld nur für Zahlen, max 6 Stellen */}
               <div className="space-y-4">
      <Input
        id="survey-code"
        type="tel"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={6}
        placeholder="6-stelligen Code eingeben"
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
     
    
                <Button onClick={handleSubmit}  className="w-full sm:w-48" variant="outline">Weiter</Button>
                   </div>
              
            </CardContent>
            
            <CardContent className="w-full sm:w-48 ">

                
                <Button
       
          onClick={() => router.back()}
          variant="outline" >
          zurück
        </Button>
             
              
            </CardContent>
            
          </Card>
        </div>
      </main>
    </div>
  );
}

/*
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