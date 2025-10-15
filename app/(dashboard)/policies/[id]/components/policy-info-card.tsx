// app/(dashboard)/policies/[id]/components/policy-info-card.tsx

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Policy, Customer, InsuranceProvider, User } from '@/types/api';
import Link from 'next/link';
import {
  User as UserIcon, Building, Briefcase, Hash, Calendar, Car, CreditCard, DollarSign, ShieldCheck, FileText
} from 'lucide-react';

interface PolicyInfoCardProps {
  title: string;
  policy?: Policy;
  customer?: Partial<Customer>; // Use Partial to be more flexible
  provider?: Partial<InsuranceProvider>;
  agent?: Partial<User>;
}

const InfoRow = ({ icon, label, value, href }: { icon: React.ReactNode; label: string; value?: string | number | null, href?: string }) => {
  const content = <span className="font-medium text-right break-all">{value || 'N/A'}</span>;
  
  return (
    <div className="flex items-start justify-between text-sm py-2 border-b last:border-b-0">
      <div className="flex items-center gap-3 text-muted-foreground whitespace-nowrap pr-4">
        {icon}
        <span>{label}</span>
      </div>
      {href ? (
        <Link href={href} className="text-primary hover:underline font-medium text-right break-all">
          {value || 'N/A'}
        </Link>
      ) : content}
    </div>
  );
};

export function PolicyInfoCard({ title, policy, customer, provider, agent }: PolicyInfoCardProps) {
  let content;

  if (policy) {
    content = (
      <>
        <InfoRow icon={<Calendar className="h-4 w-4" />} label="Start Date" value={new Date(policy.policy_start_date!).toLocaleDateString()} />
        <InfoRow icon={<Calendar className="h-4 w-4" />} label="End Date" value={new Date(policy.policy_end_date!).toLocaleDateString()} />
        <InfoRow icon={<DollarSign className="h-4 w-4" />} label="Total Premium" value={`KES ${Number(policy.total_premium_amount).toLocaleString()}`} />
        <InfoRow icon={<CreditCard className="h-4 w-4" />} label="Payment Type" value={policy.is_installment ? 'Installment' : 'Full Payment'} />
        {policy.vehicle_registration_number && <InfoRow icon={<Car className="h-4 w-4" />} label="Vehicle Reg." value={policy.vehicle_registration_number} />}
        {policy.insurance_certificate_number && <InfoRow icon={<ShieldCheck className="h-4 w-4" />} label="Certificate #" value={policy.insurance_certificate_number} />}
      </>
    );
  } else if (customer) {
    content = (
      <>
        {/* ========== FIX IS HERE ========== */}
        {/* Use the 'name' field from the customer_detail object */}
        <InfoRow 
          icon={<UserIcon className="h-4 w-4" />} 
          label="Name" 
          value={(customer as any).name || 'N/A'} // Use the 'name' field
          href={customer.id ? `/customers/${customer.id}` : undefined}
        />
        <InfoRow icon={<Hash className="h-4 w-4" />} label="Phone" value={customer.phone} />
        <InfoRow icon={<UserIcon className="h-4 w-4" />} label="Email" value={customer.email} />
      </>
    );
  } else if (provider) {
    content = (
      <>
        <InfoRow icon={<Building className="h-4 w-4" />} label="Company" value={provider.name} />
        <InfoRow icon={<Building className="h-4 w-4" />} label="Email" value={provider.email} />
        <InfoRow icon={<Building className="h-4 w-4" />} label="Phone" value={provider.phone_number} />
      </>
    );
  } else if (agent) {
    content = (
      <>
        {/* Use both first_name and last_name for the agent */}
        <InfoRow icon={<Briefcase className="h-4 w-4" />} label="Name" value={`${agent.first_name || ''} ${agent.last_name || ''}`.trim()} />
        <InfoRow icon={<Briefcase className="h-4 w-4" />} label="Email" value={agent.email} />
      </>
    );
  }

  const getIcon = () => {
    if (policy) return <FileText className="h-5 w-5" />;
    if (customer) return <UserIcon className="h-5 w-5" />;
    if (provider) return <Building className="h-5 w-5" />;
    if (agent) return <Briefcase className="h-5 w-5" />;
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-base font-semibold">
          {getIcon()} {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6 py-2">
        {content}
      </CardContent>
    </Card>
  );
}