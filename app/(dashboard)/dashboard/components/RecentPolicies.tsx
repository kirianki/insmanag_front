'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowUpRight } from 'lucide-react';
import { PolicyList, PolicyStatus } from '@/types/api';

const getStatusBadgeVariant = (status?: PolicyStatus): 'success' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'ACTIVE': case 'ACTIVE_INSTALLMENT': return 'success';
    case 'AWAITING_PAYMENT': case 'PAID_PENDING_ACTIVATION': return 'secondary';
    case 'LAPSED': case 'EXPIRED': case 'CANCELLED': return 'destructive';
    default: return 'outline';
  }
};

const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';
  return format(date, 'PP');
};

export function RecentPolicies({ policies, isLoading }: { policies: PolicyList[] | undefined, isLoading: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Policies Sold</CardTitle>
          <CardDescription>A list of the most recently sold policies in this period.</CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/policies">
            View All
            <ArrowUpRight className="h-4 w-4 ml-2" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden sm:table-cell">Policy #</TableHead>
              <TableHead className="text-right">Premium</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && Array.from({ length: 3 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-20" /></TableCell>
                <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
              </TableRow>
            ))}
            {!isLoading && policies && policies.length > 0 && policies.map((policy, index) => (
              <TableRow key={policy.id || `policy-${index}`}>
                <TableCell>
                  <div className="font-medium">{policy.customer_name}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(policy.created_at)}</div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{policy.policy_number}</TableCell>
                <TableCell className="text-right font-medium">
                  ${Number(policy.total_premium_amount).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
            {!isLoading && (!policies || policies.length === 0) && (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  No policies sold in this period.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}