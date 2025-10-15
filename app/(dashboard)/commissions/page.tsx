// app/(dashboard)/commissions/page.tsx

'use client';

import React from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MyCommissionsTab } from './components/MyCommissionsTab';
import { PayoutBatchesTab } from './components/PayoutBatchesTab';
import { CustomerPaymentsTab } from './components/CustomerPaymentsTab';
import { CommissionApprovalTab } from './components/CommissionApprovalTab'; // Import new tab
import { useAuth } from '@/lib/auth';
import { getUserRoles } from '@/lib/utils';

export default function CommissionsPage() {
    const { user } = useAuth();
    const roles = getUserRoles(user);
    
    // Define roles with specific permissions
    const isManager = roles.includes('Branch Manager');
    const isAdmin = roles.includes('Agency Admin');
    const isManagerOrAdmin = isManager || isAdmin;

    // Set the number of columns for the TabsList dynamically
    const gridCols = `grid-cols-${1 + (isManagerOrAdmin ? 2 : 0) + (isAdmin ? 1 : 0)}`;

    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <PageHeader title="Commissions & Payouts" />
            
            <Tabs defaultValue="my-commissions" className="w-full">
                <TabsList className={`grid w-full ${gridCols}`}>
                    <TabsTrigger value="my-commissions">All Records</TabsTrigger>
                    {isManagerOrAdmin && <TabsTrigger value="approval-queue">Approval Queue</TabsTrigger>}
                    {isAdmin && <TabsTrigger value="payout-batches">Payout Batches</TabsTrigger>}
                    {isManagerOrAdmin && <TabsTrigger value="customer-payments">Payment Log</TabsTrigger>}
                </TabsList>

                <TabsContent value="my-commissions" className="mt-4">
                    <MyCommissionsTab />
                </TabsContent>

                {isManagerOrAdmin && (
                    <TabsContent value="approval-queue" className="mt-4">
                        <CommissionApprovalTab />
                    </TabsContent>
                )}

                {isAdmin && (
                    <TabsContent value="payout-batches" className="mt-4">
                        <PayoutBatchesTab />
                    </TabsContent>
                )}
                
                {isManagerOrAdmin && (
                    <TabsContent value="customer-payments" className="mt-4">
                        <CustomerPaymentsTab />
                    </TabsContent>
                )}
            </Tabs>
        </div>
    );
}