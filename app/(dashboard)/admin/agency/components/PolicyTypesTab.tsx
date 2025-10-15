'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPolicyTypes, createPolicyType, updatePolicyType, deletePolicyType } from '@/services/policyService';
import { PolicyType } from '@/types/api';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/lib/hooks';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

const policyTypeSchema = z.object({
  name: z.string().min(2, "Name is required"),
  requires_vehicle_reg: z.boolean().default(false),
  is_active: z.boolean().default(true),
});
type PolicyTypeFormData = z.infer<typeof policyTypeSchema>;

function PolicyTypeForm({ policyType, onSubmit, isPending }: { policyType?: PolicyType | null, onSubmit: (data: PolicyTypeFormData) => void, isPending: boolean }) {
  const form = useForm<PolicyTypeFormData>({
    resolver: zodResolver(policyTypeSchema),
    defaultValues: {
      name: policyType?.name || "",
      requires_vehicle_reg: policyType?.requires_vehicle_reg || false,
      is_active: policyType?.is_active ?? true,
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem><FormLabel>Policy Type Name</FormLabel><FormControl><Input placeholder="e.g., Motor Private" {...field} /></FormControl><FormMessage /></FormItem>
        )}/>
        <FormField control={form.control} name="requires_vehicle_reg" render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel>Requires Vehicle Registration</FormLabel></FormItem>
        )}/>
        <FormField control={form.control} name="is_active" render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel>Is Active</FormLabel></FormItem>
        )}/>
        <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save Policy Type"}</Button>
      </form>
    </Form>
  );
}

export function PolicyTypesTab({ agencyId }: { agencyId: string }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<PolicyType | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // ========== THIS IS THE CORRECTED CODE ==========
  const { data, isLoading } = useQuery({
    queryKey: ['policyTypes', agencyId],
    // `getPolicyTypes` expects a string `agencyId` as its first argument.
    // We are now passing it correctly.
    queryFn: () => getPolicyTypes(agencyId).then(res => res.data),
    enabled: !!agencyId,
  });
  // ===============================================

  const mutation = useMutation({
    mutationFn: (formData: PolicyTypeFormData) => {
      if (selectedType?.id) {
        return updatePolicyType(agencyId, selectedType.id, formData);
      }
      return createPolicyType(agencyId, formData);
    },
    onSuccess: () => {
      toast.success(selectedType ? "Policy Type updated" : "Policy Type created");
      queryClient.invalidateQueries({ queryKey: ['policyTypes', agencyId] });
      setDialogOpen(false);
    },
    onError: (error: any) => toast.error("Failed", { description: error.message })
  });

  const deleteMutation = useMutation({
    mutationFn: (typeId: string) => deletePolicyType(agencyId, typeId),
    onSuccess: () => {
        toast.success("Policy Type deleted");
        queryClient.invalidateQueries({ queryKey: ['policyTypes', agencyId] });
    },
    onError: (error: any) => toast.error("Delete failed", { description: error.message }),
  });
  
  const columns: ColumnDef<PolicyType>[] = [
    { accessorKey: "name", header: "Name" },
    { header: "Requires Vehicle Reg", cell: ({ row }) => row.original.requires_vehicle_reg ? "Yes" : "No" },
    { header: "Status", cell: ({ row }) => row.original.is_active ? "Active" : "Inactive" },
    { id: "actions", cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => { setSelectedType(row.original); setDialogOpen(true); }}>Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-red-500" onClick={() => deleteMutation.mutate(row.original.id)}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )},
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Manage Policy Types</CardTitle>
            <CardDescription>Create and configure the types of policies your agency sells.</CardDescription>
          </div>
          <Button onClick={() => { setSelectedType(null); setDialogOpen(true); }}>Add Policy Type</Button>
        </div>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={data?.results || []} isLoading={isLoading} />
      </CardContent>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedType ? "Edit Policy Type" : "Create New Policy Type"}</DialogTitle>
          </DialogHeader>
          <PolicyTypeForm policyType={selectedType} onSubmit={(data) => mutation.mutate(data)} isPending={mutation.isPending} />
        </DialogContent>
      </Dialog>
    </Card>
  );
}