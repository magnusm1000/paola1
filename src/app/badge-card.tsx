import { Award } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export function BadgeCard({ name }: { name: string }) {
  return (
    <Card className="w-full shadow-sm">
      <CardHeader>
        <div className="flex items-start gap-6">
          <Badge
            variant="outline"
            className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary/50 bg-background p-0"
          >
            <Award className="h-10 w-10 text-primary" />
          </Badge>
          <div className="flex-grow space-y-1">
            <CardTitle className="text-2xl font-headline">Willkommen zurück, {name}!</CardTitle>
            <CardDescription>Hier ist dein Fortschritt und dein nächster Meilenstein.</CardDescription>
            <div className="pt-2">
                <h3 className="font-semibold text-foreground">Nächster Meilenstein: Umfrage-Champion</h3>
                <p className="text-sm text-muted-foreground">Benötigt: 60 Stunden Lernzeit & 5 abgeschlossene Umfragen</p>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
