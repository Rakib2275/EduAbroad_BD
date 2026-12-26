'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ShapContributionChart({
  shapData,
}: {
  shapData?: Record<string, number> | null;
}) {
  const entries = shapData
    ? Object.entries(shapData).map(([feature, value]) => ({
        feature,
        impact: Number(value),
      }))
    : [];

  if (entries.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-[#1E3A5F]">
          SHAP Feature Contribution (Why This Prediction?)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={entries}
              layout="vertical"
              margin={{ top: 8, right: 20, left: 30, bottom: 8 }}
            >
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="feature"
                width={110}
                tick={{ fontSize: 12 }}
              />
              <Tooltip />
              <ReferenceLine x={0} stroke="#94a3b8" />
              <Bar dataKey="impact" radius={[4, 4, 4, 4]}>
                {entries.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.impact >= 0 ? '#16a34a' : '#e11d48'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
