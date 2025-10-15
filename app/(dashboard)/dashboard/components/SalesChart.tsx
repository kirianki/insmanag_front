'use client';

import { BarChart } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardAnalytics } from '@/types/api';

export function SalesChart({ data, isLoading }: { data: DashboardAnalytics['sales_over_time'] | undefined, isLoading: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales Overview</CardTitle>
        <CardDescription>Premium collected over the last 6 months.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <Skeleton className="h-60 w-full" />
        ) : (
            <div className="h-60 w-full p-4 flex flex-col items-center justify-center bg-secondary rounded-lg">
                <BarChart className="h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm font-semibold text-muted-foreground">Chart Data Ready</p>
                <p className="text-xs text-muted-foreground mb-2">Replace this view with a chart component.</p>
                <pre className="text-xs p-2 bg-background rounded-md w-full overflow-auto">
                    {JSON.stringify(data, null, 2)}
                </pre>
            </div>
        )}
      </CardContent>
    </Card>
  );
}