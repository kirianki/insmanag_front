'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAuditLogs } from '@/services/utilityService';
import { SystemLog } from '@/types/api';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/shared/DataTable';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DateRangePicker } from '@/components/shared/DataRangePicker';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { useDebounce } from 'use-debounce';

const columns: ColumnDef<SystemLog>[] = [
  { 
    header: "Timestamp", 
    accessorKey: "created_at",
    cell: ({ row }) => new Date(row.original.created_at).toLocaleString()
  },
  { header: "User", accessorKey: "user_email" },
  { header: "Action", accessorKey: "action_type" },
  { header: "Branch", accessorKey: "branch_name" },
  { 
    header: "Details", 
    cell: ({ row }) => <pre className="text-xs bg-muted p-1 rounded-sm">{JSON.stringify(row.original.details)}</pre>
  },
  { header: "IP Address", accessorKey: "ip_address" },
];

export function AuditLogsTab() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [userSearch, setUserSearch] = useState('');
  const [debouncedUserSearch] = useDebounce(userSearch, 500);
  
  const queryParams = useMemo(() => {
    const params: Record<string, string> = {};
    if (dateRange?.from) params.created_at__date__gte = format(dateRange.from, 'yyyy-MM-dd');
    if (dateRange?.to) params.created_at__date__lte = format(dateRange.to, 'yyyy-MM-dd');
    if (debouncedUserSearch) params.user_email__icontains = debouncedUserSearch; // Assuming backend supports this filter
    return params;
  }, [dateRange, debouncedUserSearch]);

  const { data, isLoading } = useQuery({
    queryKey: ['auditLogs', queryParams],
    queryFn: () => getAuditLogs(queryParams).then(res => res.data),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Logs</CardTitle>
        <CardDescription>Review a trail of all significant actions taken within the system.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
            <Input 
                placeholder="Filter by user email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="max-w-sm"
            />
            <DateRangePicker date={dateRange} setDate={setDateRange} />
        </div>
        <DataTable columns={columns} data={data?.results || []} isLoading={isLoading} />
      </CardContent>
    </Card>
  );
}