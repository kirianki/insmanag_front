'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, HandCoins, FileText, Percent } from "lucide-react";
import { DashboardAnalytics } from "@/types/api";

// Reusable StatCard
function StatCard({ title, icon: Icon, value, footer, isLoading }: { 
  title: string; 
  icon: React.ElementType; 
  value: string | number; 
  footer?: string;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-3/4 mb-1" />
            <Skeleton className="h-3 w-1/2" />
          </>
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            {footer && <p className="text-xs text-muted-foreground">{footer}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// Renders the set of KPI cards
export function StatCards({ kpis, isLoading }: { kpis: DashboardAnalytics['kpis'] | undefined, isLoading: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard 
        title="Premium Written" 
        icon={DollarSign}
        isLoading={isLoading}
        value={kpis ? `KSh ${kpis.total_premium_written.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'N/A'}
        footer={`Policies Sold: ${kpis?.policies_sold ?? '0'}`}
      />
      <StatCard 
        title="Commission Earned" 
        icon={HandCoins}
        isLoading={isLoading}
        value={kpis ? `KSh ${kpis.commission_earned_approved.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'N/A'}
        footer={`Pending: KSh ${kpis?.commission_earned_pending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}`}
      />
      <StatCard 
        title="Lead Conversion" 
        icon={Percent}
        isLoading={isLoading}
        value={kpis ? `${kpis.lead_conversion_rate_percent}%` : 'N/A'}
        footer="Based on leads converted to customers"
      />
      <StatCard 
        title="Claims Filed" 
        icon={FileText}
        isLoading={isLoading}
        value={kpis?.claims_filed_count ?? 'N/A'}
        footer={`Total Value: KSh ${kpis?.claims_total_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}`}
      />
    </div>
  );
}
