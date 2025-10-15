'use client';

import { useQuery } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { Policy } from '@/types/api';
import { getPolicyById, getInstallmentsForPolicy } from '@/services/policyService';

import { PolicyHeader } from './policy-header';
import { PolicyInfoCard } from './policy-info-card';
import { InstallmentsSection } from './installments-section';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';

// The component now accepts policyId
interface PolicyDetailsClientProps {
  policyId: string;
}

export function PolicyDetailsClient({ policyId }: PolicyDetailsClientProps) {

  const { data: policy, isLoading: isPolicyLoading, isError: isPolicyError, error: policyFetchError } = useQuery({
    queryKey: ['policy', policyId],
    queryFn: () => getPolicyById(policyId).then(res => res.data),
    // The query will not run until policyId is a valid string. This is crucial.
    enabled: !!policyId,
    retry: (failureCount, error: any) => {
      // Don't retry on common client or not found errors
      if (error?.response?.status === 401 || error?.response?.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });

  const { data: installmentsData, isLoading: isInstallmentsLoading } = useQuery({
    queryKey: ['installments', policyId],
    queryFn: () => getInstallmentsForPolicy(policyId).then(res => res.data),
    // Enable this query only after the main policy has been successfully fetched and is an installment policy
    enabled: !!policy && policy.is_installment,
  });

  // Handle Initial Loading State
  if (isPolicyLoading) {
    return (
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        {/* Skeleton for Header */}
        <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-10 w-32" />
        </div>
        {/* Skeleton for Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Handle Error State (404, 401, etc.)
  if (isPolicyError) {
    const errorStatus = (policyFetchError as any)?.response?.status;
    const isUnauthorized = errorStatus === 401;
    const isNotFound = errorStatus === 404;

    return (
       <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <PageHeader title={isUnauthorized ? "Authentication Required" : "Error"} />
        <div className="text-center py-8">
          <p className="text-destructive mb-4 text-lg">
            {isUnauthorized 
              ? "Your session has expired or you do not have permission."
              : isNotFound
              ? "The policy you are looking for could not be found."
              : "An error occurred while loading the policy."
            }
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Please check the policy ID or try logging in again.
          </p>
          {isUnauthorized && (
            <Button onClick={() => window.location.href = '/login'}>
              Go to Login
            </Button>
          )}
        </div>
      </div>
    );
  }
  
  // This is a final safeguard. If the query succeeds but returns nothing, treat as not found.
  if (!policy) {
    return notFound();
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <PolicyHeader policy={policy} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-6">
          <PolicyInfoCard title="Policy Details" policy={policy} />
          {policy.is_installment && (
            <InstallmentsSection
              policyId={policy.id}
              installments={installmentsData?.results || []}
              isLoading={isInstallmentsLoading}
            />
          )}
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          {/* Pass the correct nested object props to the card component */}
          <PolicyInfoCard title="Customer Details" customer={policy.customer_detail} />
          <PolicyInfoCard title="Provider Details" provider={policy.provider_detail} />
          <PolicyInfoCard title="Agent Details" agent={policy.agent_detail} />
        </div>
      </div>
    </div>
  );
}