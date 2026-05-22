
'use client';

import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/router';
import { useTranslation } from '../../hooks/useTranslation';

export default function FeaturePage() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <div className="container flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">{t.comingSoon}</h1>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-lg gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t.comingSoonDesc}</CardTitle>
              <CardDescription>
                {t.comingSoonHint}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.back()} variant="outline" className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t.back}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
