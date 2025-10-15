// app/(dashboard)/claims/[claimId]/components/claim-header.tsx

'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Claim, ClaimStatus, SettleClaimRequest } from '@/types/api';
import { approveClaim, rejectClaim, settleClaim } from '@/services/claimService';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/lib/hooks';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

const getStatusBadgeVariant = (status?: ClaimStatus): BadgeVariant => {
  if (!status) return 'outline';
  if (['APPROVED', 'SETTLED'].includes(status)) return 'default';
  if (['FNOL', 'UNDER_REVIEW', 'AWAITING_DOCS'].includes(status)) return 'secondary';
  return 'destructive';
};

// Settle Claim Dialog Component
function SettleClaimDialog({ claim, isOpen, setIsOpen }: { claim: Claim, isOpen: boolean, setIsOpen: (open: boolean) => void }) {
    const [amount, setAmount] = useState('');
    const queryClient = useQueryClient();
    const { toast } = useToast();

    const mutation = useMutation({
        mutationFn: (data: SettleClaimRequest) => settleClaim(claim.id, data),
        onSuccess: () => {
            toast.success("Claim Settled");
            queryClient.invalidateQueries({ queryKey: ['claim', claim.id] });
            setIsOpen(false);
        },
        onError: (err: any) => toast.error("Failed to Settle", { description: err.message }),
    });

    const handleSettle = () => {
        if (!amount) {
            toast.error("Amount is required.");
            return;
        }
        mutation.mutate({ settled_amount: amount });
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Settle Claim #{claim.claim_number}</DialogTitle>
                    <DialogDescription>Enter the final settlement amount. This action will mark the claim as SETTLED.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Label htmlFor="settled_amount">Settlement Amount (KES)</Label>
                    <Input id="settled_amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g., 95000.00" />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleSettle} disabled={mutation.isPending}>
                        {mutation.isPending ? "Settling..." : "Settle Claim"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


export function ClaimHeader({ claim }: { claim: Claim }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isSettleOpen, setIsSettleOpen] = useState(false);

  const canManage = !isAuthLoading && user?.roles?.some(role => ['Agency Admin', 'Manager'].includes(role.name));
  const claimStatus = typeof claim.status === 'object' ? claim.status.value : claim.status;

  const actionMutation = useMutation({
    mutationFn: (action: 'approve' | 'reject') => {
        return action === 'approve' ? approveClaim(claim.id) : rejectClaim(claim.id);
    },
    onSuccess: (_, action) => {
        toast.success(`Claim ${action === 'approve' ? 'Approved' : 'Rejected'}`);
        queryClient.invalidateQueries({ queryKey: ['claim', claim.id] });
    },
    onError: (err: any, action) => toast.error(`Failed to ${action} claim`, { description: err.message }),
  });

  return (
    <>
      <SettleClaimDialog claim={claim} isOpen={isSettleOpen} setIsOpen={setIsSettleOpen} />
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{claim.claim_number}</h1>
          <Badge variant={getStatusBadgeVariant(claimStatus)}>{claim.status_display}</Badge>
        </div>
        <div className="flex items-center gap-2">
          {isAuthLoading ? (
            <Skeleton className="h-10 w-48" />
          ) : canManage && (
            <>
              {['UNDER_REVIEW', 'AWAITING_DOCS'].includes(claimStatus) && (
                <Button variant="outline" onClick={() => actionMutation.mutate('approve')} disabled={actionMutation.isPending}>Approve</Button>
              )}
              {['UNDER_REVIEW', 'AWAITING_DOCS'].includes(claimStatus) && (
                <Button variant="destructive" onClick={() => actionMutation.mutate('reject')} disabled={actionMutation.isPending}>Reject</Button>
              )}
              {claimStatus === 'APPROVED' && (
                <Button onClick={() => setIsSettleOpen(true)}>Settle Claim</Button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}