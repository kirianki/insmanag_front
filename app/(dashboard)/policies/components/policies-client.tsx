// app/(dashboard)/policies/components/policies-client.tsx

'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDebounce } from 'use-debounce';
import { SortingState, PaginationState } from '@tanstack/react-table';
import { format } from 'date-fns';
import { DateRange } from 'react-day-picker';

import { getPoliciesExtended, ExtendedPolicyFilterParams, getPolicyStatistics } from '@/services/policyService';
import { PolicyList, PolicyStatus } from '@/types/api';

import { DataTable } from '@/components/shared/DataTable';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PoliciesToolbar } from './policies-toolbar';
import { CreatePolicyForm } from './create-policy-form';
import { columns } from './columns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export function PoliciesClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isCreateOpen, setCreateOpen] = useState(false);

  // --- Filter State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [providerFilter, setProviderFilter] = useState<string>('all');
  const [installmentFilter, setInstallmentFilter] = useState<string>('all');
  const [hasVehicleReg, setHasVehicleReg] = useState<boolean>(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  // --- Table State ---
  const [sorting, setSorting] = useState<SortingState>([{ id: 'created_at', desc: true }]);
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // --- Build Query Parameters ---
  const queryParams = useMemo((): ExtendedPolicyFilterParams => {
    const params: ExtendedPolicyFilterParams = {
      page: pageIndex + 1,
      page_size: pageSize,
      search: debouncedSearchTerm || undefined,
      ordering: sorting.map(s => `${s.desc ? '-' : ''}${s.id}`).join(',') || '-created_at',
    };

    if (statusFilter !== 'all') params.status = statusFilter as PolicyStatus;
    if (providerFilter !== 'all') params.provider__id = providerFilter;
    if (installmentFilter !== 'all') params.is_installment = installmentFilter === 'installment';
    if (hasVehicleReg) params.has_vehicle_registration = true;
    if (dateRange?.from) params.policy_end_date__gte = format(dateRange.from, 'yyyy-MM-dd');
    if (dateRange?.to) params.policy_end_date__lte = format(dateRange.to, 'yyyy-MM-dd');
    
    return params;
  }, [
    pageIndex, pageSize, debouncedSearchTerm, statusFilter, providerFilter, 
    installmentFilter, hasVehicleReg, dateRange, sorting
  ]);

  React.useEffect(() => {
    if (searchParams.get('create') === '1') setCreateOpen(true);
  }, [searchParams]);

  const { data: policiesData, isLoading: policiesLoading } = useQuery({
    queryKey: ['policies', queryParams],
    queryFn: () => getPoliciesExtended(queryParams),
    placeholderData: (previousData) => previousData,
  });

  const { data: statisticsData, isLoading: statsLoading } = useQuery({
    queryKey: ['policy-statistics'],
    queryFn: () => getPolicyStatistics(),
  });

  // ========== FIX IS HERE ==========
  // Data processing and memoization
  const policies = useMemo(() => 
    policiesData?.data?.results?.map((p: any): PolicyList => ({
      id: p.id,
      policy_number: p.policy_number,
      // FIX: Read status directly from the API response
      status: p.status as PolicyStatus, 
      status_display: p.status_display,
      // FIX: Read customer_name directly
      customer_name: p.customer_name,
      // FIX: Read provider_name directly
      provider_name: p.provider_name,
      // FIX: Read agent_name directly
      agent_name: p.agent_name,
      total_premium_amount: p.total_premium_amount,
      is_installment: p.is_installment,
      policy_start_date: p.policy_start_date,
      policy_end_date: p.policy_end_date,
      vehicle_registration_number: p.vehicle_registration_number,
      created_at: p.created_at,
    })) || [],
    [policiesData]
  );
  
  const pageCount = policiesData?.data?.count ? Math.ceil(policiesData.data.count / pageSize) : 0;
  const statistics = statisticsData?.data;
  const prefillCustomerId = searchParams.get('customerId') || undefined;

  const StatsSkeleton = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {[...Array(4)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-7 w-16 mt-1" />
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <>
      <Dialog open={isCreateOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Policy</DialogTitle>
            <DialogDescription>
              Fill in the details for the new insurance policy.
            </DialogDescription>
          </DialogHeader>
          <CreatePolicyForm
            initialCustomerId={prefillCustomerId}
            onSuccess={(newPolicy) => {
              setCreateOpen(false);
              router.push(`/policies/${newPolicy.id}`);
            }}
            onCancel={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        {statsLoading ? (
          <StatsSkeleton />
        ) : statistics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Policies</CardTitle>
                <Badge variant="outline">All</Badge>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statistics.total_policies || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Policies</CardTitle>
                <Badge variant="default">Live</Badge>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statistics.active_policies || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Activation</CardTitle>
                <Badge variant="secondary">Awaiting</Badge>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statistics.pending_activation || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Premium</CardTitle>
                <Badge variant="outline">KES</Badge>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Intl.NumberFormat('en-KE').format(parseFloat(statistics.total_premium_value || '0'))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        
        <Card>
          <CardHeader>
             <CardTitle className="flex items-center justify-between">
              <span>Policies</span>
              <Badge variant="outline" className="ml-2">
                {policiesData?.data?.count || 0} total
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <PoliciesToolbar
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                providerFilter={providerFilter}
                setProviderFilter={setProviderFilter}
                installmentFilter={installmentFilter}
                setInstallmentFilter={setInstallmentFilter}
                hasVehicleReg={hasVehicleReg}
                setHasVehicleReg={setHasVehicleReg}
                dateRange={dateRange}
                setDateRange={setDateRange}
                onCreateClick={() => setCreateOpen(true)}
              />

              <DataTable
                columns={columns}
                data={policies}
                isLoading={policiesLoading}
                pageCount={pageCount}
                pagination={{ pageIndex, pageSize }}
                setPagination={setPagination}
                sorting={sorting}
                setSorting={setSorting}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}