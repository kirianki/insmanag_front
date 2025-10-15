// app/(dashboard)/policies/[id]/components/policy-header.tsx (Full Final Version)

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Policy, PolicyStatus } from '@/types/api';
import { useAuth } from '@/lib/auth';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreVertical, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { DeletePolicyDialog } from '../../components/delete-policy-dialog';
import { ActivatePolicyDialog } from './activate-policy-dialog';
import { UpdateStatusDialog } from './update-status-dialog';

interface PolicyHeaderProps {
  policy: Policy;
}

const getStatusBadgeVariant = (status?: PolicyStatus) => {
    if (!status) return 'secondary';
    switch (status) {
        case 'ACTIVE': case 'ACTIVE_INSTALLMENT': return 'default';
        case 'AWAITING_PAYMENT': case 'PAID_PENDING_ACTIVATION': return 'secondary';
        case 'EXPIRED': case 'CANCELLED': return 'destructive';
        case 'LAPSED': return 'outline';
        default: return 'secondary';
    }
};

export function PolicyHeader({ policy }: PolicyHeaderProps) {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isActivateDialogOpen, setActivateDialogOpen] = useState(false);
  const [isUpdateStatusOpen, setUpdateStatusOpen] = useState(false);
  
  // --- FIX #1: Correct Role Checking ---
  // API sends roles as a simple array of strings, so we check for inclusion.
  const canManage = !isAuthLoading && user?.roles?.some(roleString => 
    roleString === 'Agency Admin' || roleString === 'Branch Manager' || roleString === 'Agent'
  );

  useEffect(() => {
    // This logging can now be removed, but is left here for verification
    console.groupCollapsed('%c[PolicyHeader Debug]', 'color: green; font-weight: bold;');
    console.log(`isAuthLoading: ${isAuthLoading}`);
    console.log('User Object:', user);
    console.log('User Roles (raw from API):', user?.roles);
    console.log(`canManage evaluated to: ${canManage}`);
    console.log(`Policy Status Value (raw from API): '${policy.status}'`);
    const shouldShowActivateButton = policy.status === 'PAID_PENDING_ACTIVATION';
    console.log(`Condition (policy.status === 'PAID_PENDING_ACTIVATION'): ${shouldShowActivateButton}`);
    console.log(`Final check for Activate button (shouldShow && canManage): ${shouldShowActivateButton && canManage}`);
    console.groupEnd();
  }, [user, isAuthLoading, canManage, policy.status]);

  return (
    <>
      <DeletePolicyDialog isOpen={isDeleteDialogOpen} setIsOpen={setDeleteDialogOpen} policyId={policy.id} policyNumber={policy.policy_number!} />
      <ActivatePolicyDialog isOpen={isActivateDialogOpen} setIsOpen={setActivateDialogOpen} policy={policy} />
      <UpdateStatusDialog isOpen={isUpdateStatusOpen} setIsOpen={setUpdateStatusOpen} policy={policy} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{policy.policy_number}</h1>
          
          {/* --- FIX #2: Correct Status Usage --- */}
          {/* API sends status as a string, so we use it directly. */}
          <Badge variant={getStatusBadgeVariant(policy.status)} className="text-sm">
            {policy.status_display}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          {isAuthLoading ? (
            <Skeleton className="h-10 w-36" />
          ) : (
            // --- FIX #2: Correct Status Usage ---
            policy.status === 'PAID_PENDING_ACTIVATION' && canManage && (
              <Button onClick={() => setActivateDialogOpen(true)}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Activate Policy
              </Button>
            )
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => router.push(`/policies/${policy.id}/edit`)}>
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit Policy</span>
              </DropdownMenuItem>
              {isAuthLoading ? (
                <DropdownMenuItem disabled>
                  <Skeleton className="h-4 w-24" />
                </DropdownMenuItem>
              ) : canManage && (
                <>
                  <DropdownMenuItem onClick={() => setUpdateStatusOpen(true)}>
                     <XCircle className="mr-2 h-4 w-4" />
                     <span>Update Status</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>Delete Policy</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
}