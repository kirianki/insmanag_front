'use client';

import { useQuery } from '@tanstack/react-query';
import { getPolicies, PolicyFilterParams } from '@/services/policyService';
import { PolicyList, PolicyStatus } from '@/types/api';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PaginationState, SortingState } from '@tanstack/react-table';

const getStatusBadgeVariant = (status?: PolicyStatus): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (!status) return 'outline';
  switch (status) {
    case 'ACTIVE': 
    case 'ACTIVE_INSTALLMENT': 
      return 'default';
    case 'AWAITING_PAYMENT': 
    case 'PAID_PENDING_ACTIVATION': 
      return 'secondary';
    case 'EXPIRED': 
    case 'CANCELLED': 
    case 'LAPSED': 
      return 'destructive';
    default: 
      return 'outline';
  }
};

// Define columns outside the component to prevent re-creation on every render
const policyColumns: ColumnDef<PolicyList>[] = [
  { 
    accessorKey: "policy_number", 
    header: "Policy #",
    // ========== FIX IS HERE ==========
    // The cell renderer correctly uses the `id` from `row.original` to build the link.
    // This assumes your API response for the list includes the `id` for each policy.
    cell: ({ row }) => (
      <Button variant="link" asChild className="p-0 font-medium h-auto">
        <Link href={`/policies/${row.original.id}`}>
          {row.original.policy_number}
        </Link>
      </Button>
    )
  },
  { accessorKey: "provider_name", header: "Provider" },
  { 
    accessorKey: "status", 
    header: "Status",
    cell: ({ row }) => {
      const { status, status_display } = row.original;
      return status ? <Badge variant={getStatusBadgeVariant(status)}>{status_display}</Badge> : 'N/A';
    }
  },
  { 
    accessorKey: "total_premium_amount", 
    header: "Premium (KES)",
    cell: ({ row }) => `KES ${Number(row.original.total_premium_amount).toLocaleString()}`
  },
  { 
    accessorKey: "policy_end_date", 
    header: "Expires On",
    cell: ({ row }) => new Date(row.original.policy_end_date).toLocaleDateString()
  },
];

export function CustomerPoliciesTab({ customerId }: { customerId: string }) {
  const router = useRouter();
  
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [sorting, setSorting] = useState<SortingState>([]);

  const pagination = { pageIndex, pageSize };

  const queryParams: PolicyFilterParams = {
      customer: customerId,
      page: pageIndex + 1,
      page_size: pageSize,
      ordering: sorting.map(s => `${s.desc ? '-' : ''}${s.id}`).join(',') || undefined,
  };
  
  const { data: policiesData, isLoading } = useQuery({
    queryKey: ['customerPolicies', customerId, pagination, sorting],
    queryFn: () => getPolicies(queryParams).then(res => res.data),
    enabled: !!customerId,
    placeholderData: (previousData) => previousData,
  });

  const pageCount = policiesData?.count ? Math.ceil(policiesData.count / pageSize) : 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => router.push(`/policies/create?customerId=${customerId}`)}>Add New Policy</Button>
      </div>

      <DataTable
        columns={policyColumns}
        // IMPORTANT: Ensure the data passed here contains the `id` for each policy.
        // Your existing code `policiesData?.results || []` is correct,
        // as long as the API sends the `id` in the list response.
        data={policiesData?.results || []}
        isLoading={isLoading}
        pageCount={pageCount}
        pagination={pagination}
        setPagination={setPagination}
        sorting={sorting}
        setSorting={setSorting}
      />
    </div>
  );
}