// app/(dashboard)/customers/page.tsx

'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { SortingState, PaginationState } from '@tanstack/react-table';
import { getCustomers, CustomerFilterParams } from '@/services/customerService';
import { columns } from './components/columns';

import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CreateCustomerForm } from './components/CreateCustomerForm';
import { CustomersToolbar } from './components/customer-toolbar';
import { Card, CardContent } from '@/components/ui/card';


export default function CustomersPage() {
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  // State for filters and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const queryParams = useMemo((): CustomerFilterParams => {
    const params: CustomerFilterParams = {
      page: pageIndex + 1,
      page_size: pageSize,
      search: debouncedSearchTerm || undefined,
      ordering: sorting.map(s => `${s.desc ? '-' : ''}${s.id}`).join(',') || undefined,
      kyc_status: statusFilter === 'all' ? undefined : (statusFilter as 'PENDING' | 'VERIFIED' | 'REJECTED'),
    };
    return params;
  }, [pageIndex, pageSize, debouncedSearchTerm, statusFilter, sorting]);

  const { data: customersData, isLoading, isError, error } = useQuery({
    queryKey: ['customers', queryParams],
    queryFn: () => getCustomers(queryParams).then((res) => res.data),
    placeholderData: (previousData) => previousData,
  });

  const customers = customersData?.results || [];
  const pageCount = customersData?.count ? Math.ceil(customersData.count / pageSize) : 0;

  if (isError) {
      return <div className="p-8 text-center text-destructive">Error loading customers: {error.message}</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
        <PageHeader title="Customers" />
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Customer</DialogTitle>
            <DialogDescription>
              Fill in the details below to add a new customer.
            </DialogDescription>
          </DialogHeader>
          <CreateCustomerForm onSuccess={() => setCreateDialogOpen(false)} />
        </DialogContent>
      </Dialog>
      
      <Card>
        <CardContent className="p-4 space-y-4">
          <CustomersToolbar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onCreateClick={() => setCreateDialogOpen(true)}
          />
          <DataTable 
            columns={columns} 
            data={customers}
            isLoading={isLoading}
            pageCount={pageCount}
            pagination={{ pageIndex, pageSize }}
            setPagination={setPagination}
            sorting={sorting}
            setSorting={setSorting}
          />
        </CardContent>
      </Card>
    </div>
  );
}