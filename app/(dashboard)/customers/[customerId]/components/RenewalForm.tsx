// app/(dashboard)/customers/[customerId]/components/RenewalForm.tsx

'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format, parseISO } from 'date-fns';

import { Renewal } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const renewalSchema = z.object({
  renewal_date: z.string().min(1, "Renewal date is required."),
  current_insurer: z.string().min(1, "Current insurer is required."),
  policy_type_description: z.string().min(1, "Policy type is required."),
  premium_estimate: z.coerce.number().optional(),
  notes: z.string().optional(),
});

type RenewalFormData = z.infer<typeof renewalSchema>;

interface RenewalFormProps {
  customerId: string;
  renewal?: Renewal; // Optional: Provide for editing
  onSubmit: (data: any) => void;
  isPending: boolean;
  onCancel: () => void;
}

export function RenewalForm({ customerId, renewal, onSubmit, isPending, onCancel }: RenewalFormProps) {
  const form = useForm<RenewalFormData>({
    resolver: zodResolver(renewalSchema),
    defaultValues: {
      renewal_date: renewal ? format(parseISO(renewal.renewal_date), 'yyyy-MM-dd') : '',
      current_insurer: renewal?.current_insurer || '',
      policy_type_description: renewal?.policy_type_description || '',
      premium_estimate: renewal?.premium_estimate ? parseFloat(renewal.premium_estimate) : undefined,
      notes: renewal?.notes || '',
    },
  });

  const handleFormSubmit = (data: RenewalFormData) => {
    const payload = {
      ...data,
      customer: customerId, // Always associate with the current customer
      premium_estimate: data.premium_estimate?.toString(),
    };
    onSubmit(payload);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
        <FormField control={form.control} name="renewal_date" render={({ field }) => (
          <FormItem><FormLabel>Renewal Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="current_insurer" render={({ field }) => (
          <FormItem><FormLabel>Current Insurer</FormLabel><FormControl><Input placeholder="e.g., Jubilee Insurance" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="policy_type_description" render={({ field }) => (
          <FormItem><FormLabel>Policy Type</FormLabel><FormControl><Input placeholder="e.g., Motor Private" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="premium_estimate" render={({ field }) => (
          <FormItem><FormLabel>Premium Estimate (KES)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="notes" render={({ field }) => (
          <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea placeholder="e.g., Customer is looking for better rates..." {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Renewal'}
          </Button>
        </div>
      </form>
    </Form>
  );
}