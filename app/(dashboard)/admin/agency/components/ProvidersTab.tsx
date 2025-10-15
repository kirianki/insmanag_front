'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInsuranceProviders } from '@/services/utilityService';
import { InsuranceProviderList } from '@/types/api';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/shared/DataTable';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';
import { ArrowUpRight, AlertCircle } from 'lucide-react';

export function ProvidersTab() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['providers', page],
    queryFn: () => getInsuranceProviders({ page }).then(res => res.data),
    keepPreviousData: true,
  });

  const columns: ColumnDef<InsuranceProviderList>[] = [
    { 
      accessorKey: "name", 
      header: "Provider Name",
    },
    { 
      accessorKey: "short_name", 
      header: "Short Name",
    },
    { 
      accessorKey: "email", 
      header: "Email",
    },
    { 
      accessorKey: "phone_number", 
      header: "Phone Number",
    },
    { 
      accessorKey: "is_active", 
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.is_active ? "success" : "secondary"}>
          {row.original.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <Button asChild variant="outline" size="sm">
          <Link href={`/admin/providers/${row.original.id}`}>
            View Details <ArrowUpRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      ),
    },
  ];

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Insurance Providers</CardTitle>
          <CardDescription>View and manage the insurance companies your agency works with.</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load insurance providers. {error instanceof Error ? error.message : 'Please try again.'}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Insurance Providers</CardTitle>
            <CardDescription>
              View and manage the insurance companies your agency works with.
            </CardDescription>
          </div>
          <Button asChild>
            <Link href="/admin/providers/new">Add New Provider</Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <DataTable 
          columns={columns} 
          data={data?.results || []} 
          isLoading={isLoading}
        />
        
        {/* Pagination Controls */}
        {data && (data.previous || data.next) && (
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              Showing {data.results.length} of {data.count} providers
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => p - 1)}
                disabled={!data.previous || isLoading}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => p + 1)}
                disabled={!data.next || isLoading}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}