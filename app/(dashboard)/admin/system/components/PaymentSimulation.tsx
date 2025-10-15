'use client';

import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getUnpaidItems, simulatePayment } from '@/services/policyService'; // Using your service file
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/lib/hooks';
import { SearchableCombobox } from '@/components/shared/SearchableCombobox';
import { useDebounce } from 'use-debounce';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { UnpaidItem } from '@/types/api'; // Make sure you've added this to your types file

export function PaymentSimulationTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedItem, setSelectedItem] = useState<UnpaidItem | null>(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 300);

  const { data: unpaidItems, isLoading } = useQuery({
    queryKey: ['unpaidItems', { search: debouncedSearch }],
    // --- FIX: Extract the .results array from the paginated response ---
    queryFn: () => getUnpaidItems({ search: debouncedSearch }).then(res => res.data.results),
  });

  const mutation = useMutation({
    mutationFn: (item: { item_id: string; item_type: 'POLICY' | 'INSTALLMENT' }) => simulatePayment(item),
    onSuccess: (response) => {
      toast.success("Simulation Successful", { description: response.data.message });
      queryClient.invalidateQueries({ queryKey: ['unpaidItems'] });
      setSelectedItem(null);
    },
    onError: (err: any) => {
      const errorMsg = err.response?.data?.detail || "An unexpected error occurred.";
      toast.error("Simulation Failed", { description: errorMsg });
    },
  });

  const handleSimulateClick = () => {
    if (selectedItem) {
      mutation.mutate({
        item_id: selectedItem.item_id,
        item_type: selectedItem.item_type,
      });
    }
  };

  // This part will now work correctly because unpaidItems is an array (or undefined during load)
  const options = unpaidItems?.map(item => ({
    value: item.item_id,
    label: `Policy #${item.policy_number} - ${item.customer_name} (${item.item_type === 'POLICY' ? 'Full Premium' : 'Installment'}) - $${item.amount_due}`
  })) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Simulation</CardTitle>
        <CardDescription>
          Select an unpaid item (full policy or installment) to simulate a payment. This will mark the item as paid and trigger any relevant backend processes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row items-end gap-4">
          <div className="grid gap-1.5 flex-1 w-full">
            <SearchableCombobox 
              options={options}
              value={selectedItem?.item_id || ''}
              onSelect={(itemId) => {
                const item = unpaidItems?.find(i => i.item_id === itemId);
                setSelectedItem(item || null);
              }}
              onSearchChange={setSearch}
              isLoading={isLoading}
              placeholder="Search for an unpaid item..."
              searchPlaceholder="Search by policy number or customer..."
            />
          </div>
          <Button onClick={handleSimulateClick} disabled={!selectedItem || mutation.isPending}>
            {mutation.isPending ? "Simulating..." : "Run Simulation"}
          </Button>
        </div>
        
        {mutation.isSuccess && (
          <Alert variant="success">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Simulation Succeeded</AlertTitle>
            <AlertDescription>{mutation.data.data.message}</AlertDescription>
          </Alert>
        )}
        {mutation.isError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Simulation Failed</AlertTitle>
            <AlertDescription>{(mutation.error as any).response?.data?.detail || (mutation.error as any).message}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}