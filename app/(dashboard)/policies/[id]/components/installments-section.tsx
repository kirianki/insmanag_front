// app/(dashboard)/policies/[policyId]/components/installments-section.tsx

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PolicyInstallment } from '@/types/api';
import { recordInstallmentPayment } from '@/services/policyService';
import { useToast } from '@/lib/hooks';
import { format } from 'date-fns';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CreditCard, DollarSign, Calendar } from 'lucide-react';

interface InstallmentsSectionProps {
  policyId: string;
  installments: PolicyInstallment[];
  isLoading: boolean;
}

export function InstallmentsSection({ policyId, installments, isLoading }: InstallmentsSectionProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (installmentId: string) => {
        // In a real app, you'd open a dialog to get these details
        const paymentData = {
            paid_on: format(new Date(), 'yyyy-MM-dd'),
            transaction_reference: `MANUAL-${Date.now()}`
        };
        return recordInstallmentPayment(policyId, installmentId, paymentData);
    },
    onSuccess: () => {
        toast.success("Payment Recorded", { description: "The installment payment has been successfully recorded."});
        queryClient.invalidateQueries({ queryKey: ['installments', policyId] });
        queryClient.invalidateQueries({ queryKey: ['policy', policyId] }); // Refetch policy to update status if needed
    },
    onError: (err: any) => {
        toast.error("Payment Failed", { description: err.response?.data?.detail || "An error occurred." });
    }
  });

  const getStatusVariant = (status: string) => {
    if (status === 'PAID') return 'default';
    if (status === 'OVERDUE') return 'destructive';
    return 'secondary';
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
            <CreditCard className="h-5 w-5" /> Installment Plan
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Due Date</TableHead>
              <TableHead>Amount (KES)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Paid On</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
                [...Array(3)].map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                         <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                    </TableRow>
                ))
            ) : installments.length > 0 ? (
                installments.map((inst) => (
                    <TableRow key={inst.id}>
                        <TableCell>{new Date(inst.due_date!).toLocaleDateString()}</TableCell>
                        <TableCell>{Number(inst.amount).toLocaleString()}</TableCell>
                        <TableCell><Badge variant={getStatusVariant(inst.status!)}>{inst.status_display}</Badge></TableCell>
                        <TableCell>{inst.paid_on ? new Date(inst.paid_on).toLocaleDateString() : 'N/A'}</TableCell>
                        <TableCell className="text-right">
                            {inst.status !== 'PAID' && (
                                <Button size="sm" onClick={() => mutation.mutate(inst.id)} disabled={mutation.isPending}>
                                    Record Payment
                                </Button>
                            )}
                        </TableCell>
                    </TableRow>
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No installments found for this policy.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}