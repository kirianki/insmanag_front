'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboardAnalytics } from '@/services/utilityService';
import { useAuth } from '@/lib/auth';
import { PageHeader } from '@/components/shared/PageHeader';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { AlertCircle } from 'lucide-react';

// Import all required dashboard components
import { DashboardFilters } from './components/DashboardFilters';
import { StatCards } from './components/StatCards';
import { RecentPolicies } from './components/RecentPolicies';
import { ActionableInsights } from './components/ActionableInsights';
import { getUserRoles } from '@/lib/utils';


export default function DashboardPage() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  
  const userRoles = getUserRoles(user);
  const isManagerOrAdmin = userRoles.includes('Branch Manager') || userRoles.includes('Agency Admin');

  // API query parameters are unchanged
  const queryParams = useMemo(() => {
    const params: { agent_id?: string; branch_id?: string; date_from?: string; date_to?: string } = {};
    if (userRoles.includes('Agent') && !isManagerOrAdmin) params.agent_id = user?.id;
    if (isManagerOrAdmin) {
      if (dateRange?.from) params.date_from = format(dateRange.from, 'yyyy-MM-dd');
      if (dateRange?.to) params.date_to = format(dateRange.to, 'yyyy-MM-dd');
    }
    if (userRoles.includes('Agency Admin') && selectedBranchId !== 'all') params.branch_id = selectedBranchId;
    return params;
  }, [user?.id, userRoles, isManagerOrAdmin, dateRange, selectedBranchId]);

  // The single API call for all dashboard data
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboardAnalytics', queryParams],
    queryFn: () => getDashboardAnalytics(queryParams).then(res => res.data),
    placeholderData: (prevData) => prevData,
  });

  const scopeTitle = data?.scope?.name ? ` - ${data.scope.name}` : '';

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" />
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error Loading Dashboard</AlertTitle>
          <AlertDescription>
            Could not fetch analytics data: {(error as Error).message}. Please refresh the page or contact support.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={`Dashboard${scopeTitle}`} />
      <p className="text-muted-foreground -mt-4">
        Welcome back, {user?.first_name || 'User'}! Here's an overview for your scope.
      </p>

      {isManagerOrAdmin && (
        <DashboardFilters 
          userRoles={userRoles}
          dateRange={dateRange}
          setDateRange={setDateRange}
          selectedBranchId={selectedBranchId}
          setSelectedBranchId={setSelectedBranchId}
          branches={(user as any)?.agency_detail?.branches}
          isLoading={isLoading}
        />
      )}
      
      {/* Pass the sliced data and loading state down to each component */}
      <StatCards kpis={data?.kpis} isLoading={isLoading} />
      
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RecentPolicies policies={data?.recent_activity.policies_sold} isLoading={isLoading} />
        </div>
        <div className="lg:col-span-2">
          <ActionableInsights insights={data?.actionable_insights} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}