
'use client';

import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function FeaturePage() {
  const router = useRouter();

  return (
    <div className="container flex-col">
       <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Kommt bald!</h1>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-lg gap-6">
          <Card>
            <CardHeader>
              <CardTitle>An dieser Stelle wird in Kürze eine neue Funktion für Sie bereitstehen.</CardTitle>
              <CardDescription>
                Lassen Sie sich überraschen.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.back()} variant="outline" className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Zurück
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
