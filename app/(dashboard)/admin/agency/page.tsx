'use client';

import React from 'react';
import { useAuth } from '@/lib/auth'; // We only need the auth hook
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BranchesTab } from './components/BranchesTab';
import { ProvidersTab } from './components/ProvidersTab';
import { PolicyTypesTab } from './components/PolicyTypesTab';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function AgencySettingsPage() {
  // CRITICAL FIX #1: Get user and the auth loading state directly from useAuth.
  const { user, isLoading: isAuthLoading } = useAuth();

  // CRITICAL FIX #2: Get the agency details and ID directly from the user object.
  // The `/users/me/` endpoint already provides this, so no extra API call is needed.
  const agency = user?.agency_detail;
  const agencyId = agency?.id;

  // The main loading state for the page is now just the authentication loading state.
  const isLoading = isAuthLoading;

  // Handle the case where the user data is loaded but there's no agency (shouldn't happen for an admin)
  if (!isLoading && !agencyId) {
    return (
        <div className="space-y-6">
            <PageHeader title="Agency Settings" />
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                    Could not find agency details for your user account. Please contact support.
                </AlertDescription>
            </Alert>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Agency Settings" />

      {/* Agency Details Card */}
      <Card>
        <CardHeader>
          <CardTitle>Agency Details</CardTitle>
          <CardDescription>
            High-level information about your agency.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading ? (
            <>
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-5 w-1/4" />
            </>
          ) : (
            <>
              <h3 className="text-xl font-semibold">{agency.agency_name}</h3>
              <p className="text-muted-foreground">Agency Code: {agency.agency_code}</p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Managing Settings */}
      {/* The tabs are now rendered as soon as the main user object is loaded. */}
      {isLoading ? (
        <Card>
            <CardContent className="pt-6">
                <Skeleton className="h-10 w-full mb-4" />
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="branches" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="branches">Branches</TabsTrigger>
            <TabsTrigger value="providers">Insurance Providers</TabsTrigger>
            <TabsTrigger value="policy-types">Policy Types</TabsTrigger>
          </TabsList>
          {/* CRITICAL FIX #3: Pass the guaranteed agencyId to the child tabs */}
          <TabsContent value="branches" className="mt-4">
            <BranchesTab agencyId={agencyId!} />
          </TabsContent>
          <TabsContent value="providers" className="mt-4">
            <ProvidersTab />
          </TabsContent>
          <TabsContent value="policy-types" className="mt-4">
            <PolicyTypesTab agencyId={agencyId!} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}