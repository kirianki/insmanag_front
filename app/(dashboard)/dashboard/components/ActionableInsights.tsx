'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardAnalytics } from '@/types/api';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { format } from 'date-fns';

export function ActionableInsights({ insights, isLoading }: { insights: DashboardAnalytics['actionable_insights'] | undefined, isLoading: boolean }) {
  const expiringPolicies = insights?.expiring_policies_in_30_days;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actionable Insights</CardTitle>
        <CardDescription>Items that require your attention.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && <Skeleton className="h-20 w-full" />}
        {!isLoading && (!expiringPolicies || expiringPolicies.length === 0) && (
          <div className="flex flex-col items-center justify-center h-24 text-center">
            <p className="text-muted-foreground">No urgent items to show.</p>
          </div>
        )}
        {!isLoading && expiringPolicies && expiringPolicies.length > 0 && (
          <div className="space-y-4">
            {expiringPolicies.map(policy => (
              <div key={policy.id} className="flex items-center justify-between p-2 rounded-md bg-secondary">
                <div className="flex items-center">
                  <ShieldAlert className="h-5 w-5 mr-3 text-amber-600" />
                  <div>
                    <p className="text-sm font-medium">{policy.customer_name}</p>
                    <p className="text-xs text-muted-foreground">
                      Policy #{policy.policy_number} expires on {format(new Date(policy.policy_end_date), 'MMM dd')}
                    </p>
                  </div>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/policies/${policy.id}`}>View</Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}