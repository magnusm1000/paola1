// ToDo AE: Dynamisch aus DB Meilensteine holen
import { Award,ChefHat } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Badge } from '../components/ui/badge';
// ToDo AE: Dynamisch aus DB Meilensteine holen
// Symbole und Bezeichner für Meilensteine anpassen

 

export function BadgeCard({ name }: { name: string }) {
  return (
    <Card className="card-content border-0">
      <CardHeader>
        <div className="flex items-start gap-6">
          <Badge
            variant="default"
            className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary/50 bg-background p-0"
          >

            <Award className="h-10 w-10 text-primary gap-y-4" color='#ffff00' />
            <ChefHat className="h-10 w-10 text-primary" color='#1e109eff' />
          </Badge>
          <div className="grid space-y-4">
            <CardTitle className="text-left text-2xl font-headline">Aktuelle Meilensteine: </CardTitle>
            <CardDescription className=" text-left text-2xl">Rasender Reporter: Bereits 4 Umfragen abgeschlossen.</CardDescription>
            <CardDescription className=" text-left text-2xl">Meisterkoch: Bereits 3 Peer-Reviews abgeschlossen.</CardDescription>
            <CardTitle className="text-left text-2xl font-headline">Nächste Meilensteine: </CardTitle>
            <CardDescription className=" text-left text-2xl">8 Umfragen abschließen</CardDescription>
<CardDescription className=" text-left text-2xl">8 Peer-Reveiws abschließen</CardDescription>
                  </div>
        </div>
      </CardHeader>
    </Card>
  );
}
