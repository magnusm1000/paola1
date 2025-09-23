'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useToast } from '../../hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '../components/ui/alert';
import { Camera } from 'lucide-react';

// Zurück Button ToDo AE


export default function InputPage() {
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Kamerazugriff verweigert',
        description: 'Bitte aktivieren Sie den Kamerazugriff in Ihren Browsereinstellungen, um diese Funktion zu nutzen.',
      });
      return null;
    }
  };

  const handleScanClick = async () => {
    setShowQrScanner(true);
    if (hasCameraPermission === null || hasCameraPermission === false) {
        await requestCamera();
    }
  };
  
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  }

  useEffect(() => {
    // Stop camera when component unmounts or scanner is hidden
    return () => {
      stopCamera();
    };
  }, []);
  
  useEffect(() => {
    if (!showQrScanner) {
        stopCamera();
    }
  }, [showQrScanner]);


  return (
    <div className="container w-full flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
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
                <Button variant="outline" size="lg" className="h-24 flex-col" onClick={handleScanClick}>
                  <Camera className="mb-2 h-8 w-8" />
                  QR-Code scannen
                </Button>
              )}

              {showQrScanner && (
                <div className="space-y-4">
                  <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
                    <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
                     {hasCameraPermission === false && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <p className="text-center text-white">Kamerazugriff nicht möglich.</p>
                      </div>
                    )}
                  </div>
                  {hasCameraPermission === false && (
                    <Alert variant="destructive">
                      <AlertTitle>Kamerazugriff erforderlich</AlertTitle>
                      <AlertDescription>Bitte erlauben Sie den Kamerazugriff, um diese Funktion zu nutzen.</AlertDescription>
                    </Alert>
                  )}
                  <Button className="w-full" disabled={!hasCameraPermission}>
                    Scannen
                  </Button>
                  <Button variant="link" onClick={() => setShowQrScanner(false)} className="w-full">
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
                  <Input id="survey-code" placeholder="Umfrage-Code eingeben" />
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