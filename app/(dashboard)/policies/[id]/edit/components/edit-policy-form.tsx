// app/(dashboard)/policies/[id]/edit/components/edit-policy-form.tsx

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

import { Policy } from '@/types/api';
import { updatePolicy } from '@/services/policyService';
import { useToast } from '@/lib/hooks';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';

// ========== FIX IS HERE: Updated Schema ==========
const formSchema = z.object({
  total_premium_amount: z.coerce.number().positive(),
  policy_start_date: z.date({ required_error: "Start date is required" }),
  policy_end_date: z.date({ required_error: "End date is required" }),
  vehicle_registration_number: z.string().optional(),
  insurance_certificate_number: z.string().optional(),
}).refine(
    (data) => data.policy_end_date > data.policy_start_date,
    {
      message: "End date must be after start date",
      path: ["policy_end_date"],
    }
);

interface EditPolicyFormProps {
  policy: Policy;
}

export function EditPolicyForm({ policy }: EditPolicyFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      total_premium_amount: parseFloat(policy.total_premium_amount),
      // Important: Convert string dates from API into Date objects for the calendar picker
      policy_start_date: new Date(policy.policy_start_date!),
      policy_end_date: new Date(policy.policy_end_date!),
      vehicle_registration_number: policy.vehicle_registration_number || '',
      insurance_certificate_number: policy.insurance_certificate_number || '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data: Partial<Policy>) => updatePolicy(policy.id, data),
    onSuccess: () => {
      toast.success("Policy Updated", { description: "The policy has been successfully updated." });
      queryClient.invalidateQueries({ queryKey: ['policy', policy.id] });
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      router.push(`/policies/${policy.id}`);
    },
    onError: (err: any) => {
      toast.error("Update Failed", { description: err.response?.data?.detail || "An error occurred." });
    }
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const payload = {
        ...values,
        total_premium_amount: values.total_premium_amount.toString(),
        // Format dates back to YYYY-MM-DD strings for the API
        policy_start_date: format(values.policy_start_date, 'yyyy-MM-dd'),
        policy_end_date: format(values.policy_end_date, 'yyyy-MM-dd'),
    };
    mutation.mutate(payload);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Editable Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="total_premium_amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Premium Amount (KES)</FormLabel>
                  <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ========== FIX IS HERE: Added Date Pickers ========== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="policy_start_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Policy Start Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="policy_end_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Policy End Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < form.getValues('policy_start_date')} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {policy.policy_type_detail?.requires_vehicle_reg && (
              <FormField
                control={form.control}
                name="vehicle_registration_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vehicle Registration Number</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="insurance_certificate_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Insurance Certificate Number</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </Form>
  );
}