'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { createClaim } from '@/services/claimService';
import { getCustomers } from '@/services/customerService';
import { getPolicies } from '@/services/policyService';
import { useToast } from '@/lib/hooks';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { SearchableCombobox } from '@/components/shared/SearchableCombobox';
import { useDebounce } from 'use-debounce';

const claimSchema = z.object({
  customer: z.string().uuid("A customer must be selected."),
  policy: z.string().uuid("A policy must be selected."),
  date_of_loss: z.string().min(1, "Date of loss is required."),
  loss_description: z.string().min(10, "Please provide a detailed description."),
});
type ClaimFormData = z.infer<typeof claimSchema>;

export function FileClaimForm({ onSuccess }: { onSuccess: (newClaimId: string) => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [customerSearch, setCustomerSearch] = useState('');
  const [debouncedCustomerSearch] = useDebounce(customerSearch, 300);

  const form = useForm<ClaimFormData>({ 
    resolver: zodResolver(claimSchema),
    mode: 'onChange' 
  });

  const selectedCustomerId = form.watch('customer');

  // Query 1: Search for Customers to populate the first dropdown
  const { data: customers, isLoading: isLoadingCustomers } = useQuery({
    queryKey: ['customers', { search: debouncedCustomerSearch }],
    queryFn: () => getCustomers({ search: debouncedCustomerSearch }).then(res => res.data.results)
  });

  // Query 2: Fetch policies ONLY for the selected customer
  const { data: customerPolicies, isLoading: isLoadingPolicies } = useQuery({
    queryKey: ['policies', { customer: selectedCustomerId }],
    queryFn: () => getPolicies({ customer: selectedCustomerId }).then(res => res.data.results),
    enabled: !!selectedCustomerId, // This query only runs after a customer is selected
  });

  const mutation = useMutation({
    mutationFn: createClaim,
    onSuccess: (response) => {
        toast.success("Claim Filed Successfully", { description: `Claim #${response.data.claim_number} has been created.` });
        queryClient.invalidateQueries({ queryKey: ['claims'] });
        onSuccess(response.data.id);
    },
    onError: (err: any) => {
        const errorMessages = Object.values(err.response?.data || {}).flat().join(' ') || "An unexpected error occurred.";
        toast.error("Claim Failed", { description: errorMessages });
    },
  });

  const onSubmit = (data: ClaimFormData) => {
    // The `claimant` is now the `customer` field from our form data.
    const payload = {
        policy: data.policy,
        claimant: data.customer,
        date_of_loss: data.date_of_loss,
        loss_description: data.loss_description,
    };
    mutation.mutate(payload);
  };
  
  const onInvalid = (errors: any) => {
    console.error("Form validation errors:", errors);
    toast.error("Invalid Form", { description: "Please check the form for errors and try again." });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-4">
        {/* Step 1: Select Customer */}
        <FormField control={form.control} name="customer" render={({ field }) => (
          <FormItem><FormLabel>Select Customer</FormLabel><FormControl>
            <SearchableCombobox 
              options={customers?.map(c => ({ value: c.id, label: `${c.first_name} ${c.last_name} (${c.phone})` })) || []}
              value={field.value} 
              onSelect={(value) => {
                field.onChange(value);
                form.setValue('policy', ''); // Reset policy selection when customer changes
              }}
              onSearchChange={setCustomerSearch}
              isLoading={isLoadingCustomers} 
              placeholder="Search for a customer..." 
              searchPlaceholder="Search by name or phone..."
            />
          </FormControl><FormMessage /></FormItem>
        )}/>

        {/* Step 2: Select Policy (only enabled if a customer is selected) */}
        <FormField control={form.control} name="policy" render={({ field }) => (
          <FormItem><FormLabel>Select Policy</FormLabel><FormControl>
            <SearchableCombobox 
              options={customerPolicies?.map(p => ({ value: p.id, label: `Policy #${p.policy_number} - ${p.provider_name}` })) || []}
              value={field.value} 
              onSelect={field.onChange}
              isLoading={isLoadingPolicies} 
              placeholder={!selectedCustomerId ? "Select a customer first" : "Select a policy..."}
              searchPlaceholder="Policies for selected customer"
              disabled={!selectedCustomerId || isLoadingPolicies}
            />
          </FormControl><FormMessage /></FormItem>
        )}/>
        
        <FormField control={form.control} name="date_of_loss" render={({ field }) => (
          <FormItem><FormLabel>Date of Loss</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
        )}/>
        <FormField control={form.control} name="loss_description" render={({ field }) => (
          <FormItem><FormLabel>Description of Loss</FormLabel><FormControl><Textarea placeholder="Describe what happened..." {...field} /></FormControl><FormMessage /></FormItem>
        )}/>

        <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Submitting..." : "Submit Claim"}
        </Button>
      </form>
    </Form>
  );
}