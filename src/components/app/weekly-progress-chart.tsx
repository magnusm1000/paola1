'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const chartConfig = {
  'Mitarbeiterzufriedenheit 2024': {
    label: 'Zufriedenheit',
    color: 'hsl(var(--chart-1))',
  },
  'Feedback zur Arbeitsumgebung': {
    label: 'Arbeitsumgebung',
    color: 'hsl(var(--chart-2))',
  },
  'IT-Service-Bewertung': {
    label: 'IT-Service',
    color: 'hsl(var(--chart-3))',
  },
    'Schulungs- und Entwicklungsbedarf': {
    label: 'Schulungsbedarf',
    color: 'hsl(var(--chart-4))',
  },
};

export function WeeklyProgressChart({ data }: { data: any[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} />
          <YAxis unit="%" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: 'hsl(var(--background))',
              borderColor: 'hsl(var(--border))',
            }}
          />
          {Object.keys(chartConfig).map((key) => (
            <Bar key={key} dataKey={key} fill={chartConfig[key as keyof typeof chartConfig].color} radius={[4, 4, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
