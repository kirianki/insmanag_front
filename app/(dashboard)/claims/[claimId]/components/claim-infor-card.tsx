// app/(dashboard)/claims/[claimId]/components/claim-info-card.tsx

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Claim } from '@/types/api';
import Link from 'next/link';
import { FileText, DollarSign, Calendar, User, Shield } from 'lucide-react';

const InfoRow = ({ icon, label, value, href }: { icon: React.ReactNode; label: string; value?: string | number | null; href?: string }) => (
    <div className="flex items-start justify-between text-sm py-2 border-b last:border-b-0">
      <div className="flex items-center gap-3 text-muted-foreground whitespace-nowrap pr-4">{icon}<span>{label}</span></div>
      {href ? (<Link href={href} className="text-primary hover:underline font-medium text-right break-all">{value || 'N/A'}</Link>) : (<span className="font-medium text-right break-all">{value || 'N/A'}</span>)}
    </div>
);

export function ClaimInfoCard({ title, claim }: { title: string, claim: Claim }) {
  let content;

  if (title === 'Claim Summary') {
    content = (
        <>
            <InfoRow icon={<Calendar className="h-4 w-4" />} label="Date of Loss" value={new Date(claim.date_of_loss).toLocaleDateString()} />
            <InfoRow icon={<DollarSign className="h-4 w-4" />} label="Est. Loss" value={claim.estimated_loss_amount ? `KES ${Number(claim.estimated_loss_amount).toLocaleString()}` : 'N/A'} />
            <InfoRow icon={<DollarSign className="h-4 w-4" />} label="Amount Settled" value={claim.settled_amount ? `KES ${Number(claim.settled_amount).toLocaleString()}` : 'N/A'} />
            <InfoRow icon={<User className="h-4 w-4" />} label="Reported By" value={claim.reported_by_email} />
        </>
    );
  } else if (title === 'Policy Information') {
    content = (
        <>
            <InfoRow icon={<Shield className="h-4 w-4" />} label="Policy #" value={claim.policy_number} href={`/policies/${claim.policy}`} />
            <InfoRow icon={<User className="h-4 w-4" />} label="Claimant" value={claim.claimant_name} href={`/customers/${claim.claimant}`} />
        </>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base font-semibold">{title}</CardTitle></CardHeader>
      <CardContent className="px-6 py-2">
        {content}
        {title === 'Claim Summary' && (
            <div className="pt-4">
                <p className="text-sm font-medium mb-2 text-muted-foreground">Loss Description</p>
                <p className="text-sm bg-muted p-3 rounded-md">{claim.loss_description}</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}