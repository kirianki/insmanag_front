// app/(dashboard)/claims/page.tsx

'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { useRouter } from 'next/navigation';
import { SortingState, PaginationState } from '@tanstack/react-table';

import { getClaims, ClaimFilterParams } from '@/services/claimService';
import { ClaimStatus } from '@/types/api';
import { columns } from './components/columns';

import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { FileClaimForm } from './components/FileClaimForm';
import { ClaimsToolbar } from './components/claims-toolbar';

export default function ClaimsPage() {
  const [isCreateOpen, setCreateOpen] = useState(false);
  const router = useRouter();

  // State for filters and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const queryParams = useMemo((): ClaimFilterParams => {
    return {
      page: pageIndex + 1,
      page_size: pageSize,
      search: debouncedSearchTerm || undefined,
      ordering: sorting.map(s => `${s.desc ? '-' : ''}${s.id}`).join(',') || undefined,
      status: statusFilter === 'all' ? undefined : (statusFilter as ClaimStatus),
    };
  }, [pageIndex, pageSize, debouncedSearchTerm, statusFilter, sorting]);

  const { data: claimsData, isLoading } = useQuery({
    queryKey: ['claims', queryParams],
    queryFn: () => getClaims(queryParams).then(res => res.data),
    placeholderData: (previousData) => previousData,
  });

  const claims = claimsData?.results || [];
  const pageCount = claimsData?.count ? Math.ceil(claimsData.count / pageSize) : 0;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <PageHeader title="Claims Management" />

      <Card>
        <CardContent className="p-4 space-y-4">
          <ClaimsToolbar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onCreateClick={() => setCreateOpen(true)}
          />
          <DataTable 
            columns={columns} 
            data={claims} 
            isLoading={isLoading}
            pageCount={pageCount}
            pagination={{ pageIndex, pageSize }}
            setPagination={setPagination}
            sorting={sorting}
            setSorting={setSorting}
          />
        </CardContent>
      </Card>
      
      <Dialog open={isCreateOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>File a First Notice of Loss (FNOL)</DialogTitle>
            <DialogDescription>Select the policy and provide details about the incident.</DialogDescription>
          </DialogHeader>
          <FileClaimForm onSuccess={(newClaimId) => {
            setCreateOpen(false);
            router.push(`/claims/${newClaimId}`);
          }} />
        </DialogContent>
      </Dialog>
    </div>
  );
}