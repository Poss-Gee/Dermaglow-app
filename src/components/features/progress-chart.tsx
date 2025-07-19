
"use client"

import { useMemo } from 'react';
import { format } from 'date-fns';
import { CartesianGrid, Line, LineChart, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { ScanResult } from '@/hooks/use-scan-history';

interface ProgressChartProps {
  data: ScanResult[];
}

export function ProgressChart({ data }: ProgressChartProps) {
  const chartData = useMemo(() => {
    // Reverse the data to show oldest to newest, and format for the chart
    return data.slice().reverse().map(scan => {
        const issueName = scan.issues && scan.issues.length > 0 ? scan.issues[0] : 'Health Score';
        const confidenceValue = scan.confidenceLevels && scan.confidenceLevels.length > 0 ? scan.confidenceLevels[0] : 0;
        return {
            date: format(new Date(scan.date), 'MMM d'),
            // For simplicity, we track the confidence of the *first* issue found.
            // A more complex implementation could track multiple issues.
            [issueName]: confidenceValue,
        }
    });
  }, [data]);

  const uniqueKeys = useMemo(() => {
    const keys = new Set<string>();
    data.forEach(scan => {
        if (scan.issues && scan.issues.length > 0) {
            keys.add(scan.issues[0]);
        } else {
            keys.add('Health Score');
        }
    });
    return Array.from(keys);
  }, [data]);

  return (
    <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
            data={chartData}
            margin={{
                top: 5,
                right: 20,
                left: -10,
                bottom: 5,
            }}
            >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
            />
            <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
            />
            <Tooltip
                contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Legend />
            {uniqueKeys.map((key, index) => (
                 <Line 
                    key={key} 
                    type="monotone" 
                    dataKey={key} 
                    stroke={`hsl(var(--chart-${index + 1}))`}
                    strokeWidth={2}
                    dot={{ r: 4, fill: `hsl(var(--chart-${index + 1}))` }}
                    activeDot={{ r: 6 }}
                />
            ))}
            </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
