'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { getBranches, getUsers } from '@/services/accountsService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DateRangePicker } from '@/components/shared/DataRangePicker';
import { DateRange } from 'react-day-picker';
import { Download } from 'lucide-react';
import { getUserRoles } from '@/lib/utils';

// Report types from the API endpoint description
const reportTypes = [
  { value: 'sales-summary', label: 'Sales Summary' },
  { value: 'commissions-summary', label: 'Commissions Summary' },
  { value: 'leads-summary', label: 'Leads Summary' },
  { value: 'policies-detail', label: 'Policies Detail Report' },
  { value: 'customers-detail', label: 'Customers Detail Report' },
  { value: 'claims-detail', label: 'Claims Detail Report' },
];

// Options for the new contextual filters, mirroring backend choices
const policyStatusOptions = ['DRAFT', 'ACTIVE', 'EXPIRED', 'CANCELLED'];
const claimStatusOptions = ['OPEN', 'IN_REVIEW', 'APPROVED', 'DENIED', 'SETTLED'];
const kycStatusOptions = ['PENDING', 'VERIFIED', 'REJECTED'];

interface ReportFormProps {
  onGenerate: (params: Record<string, any>) => void;
  isGenerating: boolean;
}

export function ReportForm({ onGenerate, isGenerating }: ReportFormProps) {
  const { user } = useAuth();
  const agencyId = user?.agency_detail.id;
  const userRoles = getUserRoles(user);
  
  // State for all filters
  const [reportType, setReportType] = useState('sales-summary');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [agentId, setAgentId] = useState('all');
  const [branchId, setBranchId] = useState('all');
  
  // --- NEW: State for contextual filters ---
  const [status, setStatus] = useState('all');
  const [kycStatus, setKycStatus] = useState('all');

  // Query for branches (only for Agency Admins to filter the agent list)
  const { data: branches } = useQuery({
    queryKey: ['allBranches', agencyId],
    queryFn: () => getBranches(agencyId!, { paginated: false }).then(res => res.data.results),
    enabled: !!agencyId && userRoles.includes('Agency Admin'),
  });
  
  // --- UPDATED: Query for agents is now filtered by the selected branch ---
  const { data: agents } = useQuery({
    queryKey: ['allUsers', agencyId, branchId], // Refetches when branchId changes
    queryFn: () => {
      const params: any = { agency: agencyId, paginated: false };
      if (branchId !== 'all') {
        params.branch = branchId;
      }
      return getUsers(params).then(res => res.data.results);
    },
    enabled: !!agencyId && (userRoles.includes('Branch Manager') || userRoles.includes('Agency Admin')),
  });

  // --- UPDATED: This function now builds a valid API query parameter object ---
  const handleGenerateClick = () => {
    const params: Record<string, string> = {};

    // Format dates correctly for the API
    if (dateRange?.from) {
      params.date_from = dateRange.from.toISOString().split('T')[0];
    }
    if (dateRange?.to) {
      params.date_to = dateRange.to.toISOString().split('T')[0];
    }

    // Include agent_id only if a specific agent is selected
    if (agentId !== 'all') {
      params.agent_id = agentId;
    }

    // Include contextual filters only if they are relevant and selected
    if ((reportType === 'policies-detail' || reportType === 'claims-detail') && status !== 'all') {
        params.status = status;
    }
    if (reportType === 'customers-detail' && kycStatus !== 'all') {
        params.kyc_status = kycStatus;
    }
    
    // Pass the final, clean parameters to the parent component
    onGenerate({
      reportType,
      ...params,
    });
  };

  // Helper to determine which status options to show based on report type
  const getStatusOptions = () => {
    if (reportType === 'policies-detail') return policyStatusOptions;
    if (reportType === 'claims-detail') return claimStatusOptions;
    return [];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate a Report</CardTitle>
        <CardDescription>Select report type and filters, then download the data.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* --- Main Filters --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="grid gap-2">
            <Label htmlFor="report-type">Report Type</Label>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger id="report-type"><SelectValue /></SelectTrigger>
              <SelectContent>{reportTypes.map(rt => <SelectItem key={rt.value} value={rt.value}>{rt.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Date Range</Label>
            <DateRangePicker date={dateRange} setDate={setDateRange} />
          </div>
        </div>

        {/* --- NEW: Contextual Filters that appear based on Report Type --- */}
        {(reportType === 'policies-detail' || reportType === 'claims-detail' || reportType === 'customers-detail') && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t pt-6">
                {/* Status filter for Policies and Claims */}
                {(reportType === 'policies-detail' || reportType === 'claims-detail') && (
                    <div className="grid gap-2">
                        <Label>Filter by Status</Label>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                {getStatusOptions().map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                )}
                {/* KYC Status filter for Customers */}
                {reportType === 'customers-detail' && (
                    <div className="grid gap-2">
                        <Label>Filter by KYC Status</Label>
                        <Select value={kycStatus} onValueChange={setKycStatus}>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All KYC Statuses</SelectItem>
                                {kycStatusOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>
        )}

        {/* --- Role-Based Filters for Admins and Managers --- */}
        {(userRoles.includes('Branch Manager') || userRoles.includes('Agency Admin')) && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t pt-6">
            {userRoles.includes('Agency Admin') && (
              <div className="grid gap-2">
                <Label>Filter Agents by Branch</Label>
                <Select value={branchId} onValueChange={setBranchId} disabled={!branches}><SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent><SelectItem value="all">All Branches</SelectItem>{branches?.map(b => <SelectItem key={b.id} value={b.id}>{b.branch_name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <div className="grid gap-2">
              <Label>Filter by Agent</Label>
              <Select value={agentId} onValueChange={setAgentId} disabled={!agents}><SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent><SelectItem value="all">All Agents</SelectItem>{agents?.map(a => <SelectItem key={a.id} value={a.id}>{a.first_name} {a.last_name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
        )}
        
        <Button onClick={handleGenerateClick} disabled={isGenerating}>
          <Download className="mr-2 h-4 w-4" />
          {isGenerating ? "Generating..." : "Generate & Download Report"}
        </Button>
      </CardContent>
    </Card>
  );
}