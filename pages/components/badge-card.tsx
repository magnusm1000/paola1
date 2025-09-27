// ToDo AE: Dynamisch aus DB Meilensteine holen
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
    <Card className="card">
      <CardHeader>
        <div className="flex items-start gap-6">
          <Badge
            variant="default"
            className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary/50 bg-background p-0"
          >
            <Award className="h-10 w-10 text-primary" />
          </Badge>
          <div className="card-grow space-y-1">
            <CardTitle className="text-left text-2xl font-headline">Aktueller Meilenstein</CardTitle>
            <CardDescription className=" text-left text-2xl">Bereits 4 Umfragen abgeschlossen.</CardDescription>
            <div className="text-left pt-2">
                <h3 className="font-semibold text-foreground">Nächster Meilenstein: Umfrage-Champion</h3>
                <p className="text-sm text-muted-foreground">Benötigt: 8 abgeschlossene Umfragen</p>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
