import { LucideIcon } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export interface BadgeProps {
  id: number;
  name: string;
  description: string;
  icon: LucideIcon;
  unlockedAt?: Date;
}

export function BadgeCard({name, description, icon: Icon, unlockedAt }: BadgeProps) {
  return (
    <Card className="card-content">
      <CardHeader>
        <div className="flex items-start gap-6">
          <div
            className={`flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full border-2 ${unlockedAt ? 'border-primary/50 bg-background' : 'border-dashed border-muted-foreground/50'}`}>
            <Icon className={`h-10 w-10 ${unlockedAt ? 'text-primary' : 'text-muted-foreground'}`} />
          </div>
          <div className="grid space-y-1">
            <CardTitle className="text-left text-2xl font-headline">{name}</CardTitle>
            <CardDescription className="text-left text-lg">{description}</CardDescription>
            {unlockedAt && (
              <p className="text-sm text-muted-foreground">
                Freigeschaltet am {new Date(unlockedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}