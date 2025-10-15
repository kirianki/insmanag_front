'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  createPolicyEnhanced,
  getCreatePolicyDropdownData,
  CreatePolicyRequest,
} from '@/services/policyService';
import { Policy, PolicyType } from '@/types/api';
import { useToast } from '@/lib/hooks';
import { useAuth } from '@/lib/auth';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Trash2, UserIcon, Building, FileText, CreditCard, Search, Lock } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const formSchema = z.object({
    customer: z.string().uuid({ message: "Please select a customer" }),
    agent: z.string().uuid({ message: "Agent is required" }),
    provider: z.string().uuid({ message: "Please select an insurance provider" }),
    policy_type: z.string().uuid({ message: "Please select a policy type" }),
    total_premium_amount: z.coerce.number().positive({ message: "Premium must be a positive number" }),
    policy_start_date: z.date({ required_error: "Start date is required" }),
    policy_end_date: z.date({ required_error: "End date is required" }),
    vehicle_registration_number: z.string().optional(),
    is_installment: z.boolean().default(false),
    installment_plan: z.array(z.object({
      due_date: z.date({ required_error: "Due date is required" }),
      amount: z.coerce.number().positive({ message: "Amount must be positive" }),
    })).optional(),
  }).refine(
    (data) => data.policy_end_date > data.policy_start_date,
    { message: "End date must be after start date", path: ["policy_end_date"] }
  ).refine(
    (data) => {
      if (data.is_installment && data.installment_plan) {
        const totalInstallments = data.installment_plan.reduce((sum, item) => sum + item.amount, 0);
        return Math.abs(totalInstallments - data.total_premium_amount) < 0.01;
      }
      return true;
    },
    { message: "Sum of installment amounts must equal total premium amount", path: ["installment_plan"] }
  );

interface CreatePolicyFormProps {
  onSuccess: (newPolicy: Policy) => void;
  onCancel: () => void;
  initialCustomerId?: string;
}

const FormSkeleton = () => (
    <div className="space-y-6 p-1">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
      <Skeleton className="h-10 w-32 ml-auto" />
    </div>
);

export function CreatePolicyForm({ onSuccess, onCancel, initialCustomerId }: CreatePolicyFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const [selectedPolicyType, setSelectedPolicyType] = useState<PolicyType | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');

  const getAgencyId = () => {
    if (!user) return null;
    return user.agency_detail?.id || user.agency || (user as any).agency_id;
  };
  const agencyId = getAgencyId();

  const { data: dropdownData, isLoading: dropdownLoading, error: dropdownError, refetch } = useQuery({
    queryKey: ['create-policy-dropdown', agencyId],
    queryFn: () => {
      if (!agencyId) throw new Error("No agency ID available");
      return getCreatePolicyDropdownData(agencyId);
    },
    enabled: !!agencyId && !!user,
    retry: 2,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      is_installment: false,
      installment_plan: [],
      policy_start_date: new Date(),
      policy_end_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
      agent: user?.id || '',
      vehicle_registration_number: '',
      customer: initialCustomerId || '',
      provider: '',
      policy_type: '',
      total_premium_amount: 0,
    },
  });

  const watchedPolicyType = form.watch('policy_type');
  const watchedIsInstallment = form.watch('is_installment');
  const watchedInstallmentPlan = form.watch('installment_plan');
  const watchedTotalPremium = form.watch('total_premium_amount');

  useEffect(() => {
    if (watchedPolicyType && dropdownData?.policyTypes) {
      const policyType = dropdownData.policyTypes.find(pt => pt.id === watchedPolicyType);
      setSelectedPolicyType(policyType || null);
    } else {
      setSelectedPolicyType(null);
    }
  }, [watchedPolicyType, dropdownData?.policyTypes]);

  useEffect(() => { if (user?.id) form.setValue('agent', user.id) }, [user?.id, form]);
  useEffect(() => { if (initialCustomerId) form.setValue('customer', initialCustomerId) }, [initialCustomerId, form]);

  const filteredCustomers = dropdownData?.customers?.filter(customer =>
    customerSearch === '' ||
    `${customer.first_name} ${customer.last_name}`.toLowerCase().includes(customerSearch.toLowerCase()) ||
    customer.phone.includes(customerSearch) ||
    (customer.email && customer.email.toLowerCase().includes(customerSearch.toLowerCase()))
  ) || [];

  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof formSchema>) => {
      const payload: CreatePolicyRequest = {
        ...values,
        total_premium_amount: values.total_premium_amount.toString(),
        policy_start_date: format(values.policy_start_date, 'yyyy-MM-dd'),
        policy_end_date: format(values.policy_end_date, 'yyyy-MM-dd'),
        installment_plan: values.is_installment && values.installment_plan ? values.installment_plan.map(installment => ({
          due_date: format(installment.due_date, 'yyyy-MM-dd'),
          amount: Number(installment.amount).toString(),
        })) : undefined,
      };
      return createPolicyEnhanced(payload);
    },
    onSuccess: (response) => {
      toast.success("Policy Created", { description: "The new policy has been successfully created." });
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policy-statistics'] });
      onSuccess(response.data);
    },
    onError: (err: any) => {
      const errorDetail = err.response?.data;
      const errorMessage = errorDetail?.detail || (typeof errorDetail === 'object' ? JSON.stringify(errorDetail) : "An unexpected error occurred.");
      toast.error("Creation Failed", { description: errorMessage });
    }
  });

  const addInstallment = () => {
    const currentInstallments = form.getValues('installment_plan') || [];
    const lastDueDate = currentInstallments.length > 0 ? new Date(currentInstallments[currentInstallments.length - 1].due_date) : new Date();
    const nextDueDate = new Date(lastDueDate);
    nextDueDate.setMonth(nextDueDate.getMonth() + 1);
    form.setValue('installment_plan', [...currentInstallments, { due_date: nextDueDate, amount: 0 }]);
  };

  const removeInstallment = (index: number) => {
    const currentInstallments = form.getValues('installment_plan') || [];
    form.setValue('installment_plan', currentInstallments.filter((_, i) => i !== index));
  };

  const remainingAmount = watchedInstallmentPlan && watchedTotalPremium != null
    ? watchedInstallmentPlan.reduce((sum, item) => sum - (Number(item.amount) || 0), Number(watchedTotalPremium))
    : 0;
  
  const onSubmit = (values: z.infer<typeof formSchema>) => mutation.mutate(values);

  if (authLoading || dropdownLoading) return <FormSkeleton />;

  if (!user) return <div className="text-center py-8 text-destructive">You must be logged in.</div>;
  if (!agencyId) return <div className="text-center py-8 text-destructive">Could not determine your agency.</div>;
  if (dropdownError) return <div className="text-center py-8"><p className="text-destructive">Failed to load form data.</p><Button variant="outline" onClick={() => refetch()} className="mt-4">Retry</Button></div>;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-1">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" /> Policy Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="customer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><UserIcon className="h-4 w-4" /> Customer</FormLabel>
                  <div className="space-y-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search customers by name, phone..."
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        className="pl-8"
                        disabled={!!initialCustomerId}
                      />
                    </div>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!!initialCustomerId}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select a customer" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredCustomers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.first_name} {customer.last_name} - {customer.phone}
                          </SelectItem>
                        ))}
                        {filteredCustomers.length === 0 && <div className="p-2 text-sm text-center text-muted-foreground">No customers found</div>}
                      </SelectContent>
                    </Select>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="agent"
              render={() => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><Lock className="h-4 w-4" /> Agent</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2 p-2 border rounded-md bg-muted/50 h-10">
                      <UserIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{user.first_name} {user.last_name} (You)</span>
                    </div>
                  </FormControl>
                  <FormDescription>Policies are automatically assigned to you.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="provider"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Building className="h-4 w-4" /> Insurance Provider</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select a provider" /></SelectTrigger></FormControl>
                      <SelectContent>{dropdownData?.providers.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="policy_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Policy Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select policy type" /></SelectTrigger></FormControl>
                      <SelectContent>{dropdownData?.policyTypes.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {selectedPolicyType?.requires_vehicle_reg && (
              <FormField
                control={form.control}
                name="vehicle_registration_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vehicle Registration</FormLabel>
                    <FormControl><Input placeholder="e.g., KAA123A" {...field} /></FormControl>
                    <FormDescription>Required for {selectedPolicyType.name}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="total_premium_amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Premium Amount (KES)</FormLabel>
                  <FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="policy_start_date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Policy Start Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="policy_end_date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Policy End Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < form.getValues('policy_start_date')} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
            </div>

            <FormField
              control={form.control}
              name="is_installment"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4"><div className="space-y-0.5"><FormLabel className="text-base flex items-center gap-2"><CreditCard className="h-4 w-4" /> Installment Plan</FormLabel><FormDescription>Enable to split premium into multiple payments</FormDescription></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
              )}
            />

            {watchedIsInstallment && (
              <div className="space-y-4 border p-4 rounded-md">
                <div className="flex items-center justify-between">
                  <FormLabel>Installments</FormLabel>
                  <Button type="button" variant="outline" size="sm" onClick={addInstallment}>Add Row</Button>
                </div>
                {watchedInstallmentPlan?.map((_, index) => (
                  <div key={index} className="flex items-end gap-2">
                    <FormField control={form.control} name={`installment_plan.${index}.due_date`} render={({ field }) => (<FormItem className="flex-1"><FormLabel>Due Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name={`installment_plan.${index}.amount`} render={({ field }) => (<FormItem className="flex-1"><FormLabel>Amount</FormLabel><FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeInstallment(index)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
                {typeof remainingAmount === 'number' && remainingAmount !== 0 && <div className={cn("text-sm p-2 rounded", remainingAmount > 0 ? "bg-yellow-50 text-yellow-800" : "bg-red-50 text-red-800")}>{remainingAmount > 0 ? `Remaining: ${remainingAmount.toFixed(2)}` : `Over by: ${Math.abs(remainingAmount).toFixed(2)}`}</div>}
              </div>
            )}
          </CardContent>
        </Card>
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Creating..." : "Create Policy"}</Button>
        </div>
      </form>
    </Form>
  );
}