// app/(dashboard)/customers/[customerId]/page.tsx

'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCustomerById } from '@/services/customerService';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Mail, Phone, ShieldCheck, Briefcase } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/PageHeader';

// Import all tab components
import { CustomerPoliciesTab } from './components/CustomerPoliciesTab';
import { CustomerDocumentsTab } from './components/CustomerDocumentsTab';
import { CustomerClaimsTab } from './components/CustomerClaimsTab';
import { CustomerRenewalsTab } from './components/CustomerRenewalsTab';

// Main page component
export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = params.customerId as string;

  const { data: customerResponse, isLoading, isError, error } = useQuery({
    queryKey: ['customer', customerId],
    queryFn: () => getCustomerById(customerId),
    enabled: !!customerId,
  });

  const customer = customerResponse?.data;

  if (isError) {
    return <div className="p-8 text-center text-destructive">Error: {error.message}</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      {isLoading ? (
        <Skeleton className="h-12 w-1/2" />
      ) : (
        <PageHeader 
          title={`${customer?.first_name} ${customer?.last_name}`}
          subtitle={`Customer #${customer?.customer_number}`}
        />
      )}
      
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
        <div className="md:col-span-1">
          <Card>
            <CardHeader><CardTitle>Contact Information</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-6 w-full" />)
              ) : (
                <>
                  <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-muted-foreground" /><span>{customer?.email || 'N/A'}</span></div>
                  <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-muted-foreground" /><span>{customer?.phone}</span></div>
                  <div className="flex items-center gap-3"><Briefcase className="h-4 w-4 text-muted-foreground" /><span>Agent: {customer?.assigned_agent.first_name} {customer?.assigned_agent.last_name}</span></div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                    <span>KYC Status: <Badge>{customer?.kyc_status?.label || 'N/A'}</Badge></span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 lg:col-span-3">
          <Tabs defaultValue="policies" className="w-full">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
              <TabsTrigger value="policies">Policies</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="claims">Claims</TabsTrigger>
              <TabsTrigger value="renewals">Renewals</TabsTrigger>
            </TabsList>
            <TabsContent value="policies" className="mt-4"><CustomerPoliciesTab customerId={customerId} /></TabsContent>
            <TabsContent value="documents" className="mt-4"><CustomerDocumentsTab customerId={customerId} /></TabsContent>
            <TabsContent value="claims" className="mt-4"><CustomerClaimsTab customerId={customerId} /></TabsContent>
            <TabsContent value="renewals" className="mt-4"><CustomerRenewalsTab customerId={customerId} /></TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}