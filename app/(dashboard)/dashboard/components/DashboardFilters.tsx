'use client';

import React from 'react';
import { DateRange } from 'react-day-picker';
import { DateRangePicker } from '@/components/shared/DataRangePicker';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role } from '@/lib/utils';
import { AgencyBranch } from '@/types/api';

interface DashboardFiltersProps {
  // User's roles to determine which filters to show
  userRoles: Role[];
  
  // State and setters passed down from the parent page
  dateRange: DateRange | undefined;
  setDateRange: (date: DateRange | undefined) => void;
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;
  
  // Data for populating dropdowns (fetched on the parent page)
  branches?: AgencyBranch[];
  isLoading: boolean;
}

export function DashboardFilters({ 
  userRoles, 
  dateRange, 
  setDateRange, 
  selectedBranchId,
  setSelectedBranchId,
  branches,
  isLoading
}: DashboardFiltersProps) {
  
  // Determine filter visibility based on role, as per the blueprint
  const canFilterByBranch = userRoles.includes('Agency Admin');
  // In the future, you could add a similar check for managers filtering agents
  // const canFilterByAgent = userRoles.includes('Manager') || userRoles.includes('Admin');

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center flex-wrap gap-4 mb-6 p-4 border rounded-lg bg-card">
      
      {/* --- Date Range Filter (Visible to Managers & Admins) --- */}
      <div className="grid gap-2">
        <Label htmlFor="date">Date Range</Label>
        <DateRangePicker date={dateRange} setDate={setDateRange} />
      </div>
      
      {/* --- Branch Filter (Visible to Admins Only) --- */}
      {canFilterByBranch && (
        <div className="grid gap-2">
          <Label htmlFor="branch">Branch</Label>
          <Select
            value={selectedBranchId}
            onValueChange={setSelectedBranchId}
            disabled={isLoading || !branches || branches.length === 0}
          >
            <SelectTrigger className="w-[200px]" id="branch">
              <SelectValue placeholder="Filter by branch..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {branches?.map((branch) => (
                <SelectItem key={branch.id} value={branch.id}>
                  {branch.branch_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* 
        This is a placeholder for a potential "Filter by Agent" dropdown.
        It would be conditionally rendered for Managers and Admins.
        This would require fetching a list of users to populate the dropdown.
      */}
      {/* {canFilterByAgent && ( ... )} */}

    </div>
  );
}