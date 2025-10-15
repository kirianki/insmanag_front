import { api } from '@/lib/api';
import { Customer, Lead, PaginatedLeadList, PaginatedRenewalList, Renewal } from '@/types/api';

// --- Leads ---
export const getLeads = (page = 1) => api.get<PaginatedLeadList>('/leads/', { params: { page } });
export const getLeadById = (id: string) => api.get<Lead>(`/leads/${id}/`);
export const createLead = (data: Partial<Lead>) => api.post<Lead>('/leads/', data);
export const updateLead = (id: string, data: Partial<Lead>) => api.patch<Lead>(`/leads/${id}/`, data);
export const deleteLead = (id: string) => api.delete(`/leads/${id}/`);
export const convertLeadToCustomer = (id: string) => api.post<Customer>(`/leads/${id}/convert/`, {});

// --- Renewals ---
export const getRenewals = (params: { page?: number; customer?: string } = {}) => {
  return api.get<PaginatedRenewalList>('/renewals/', { params });
};
export const createRenewal = (data: Partial<Renewal>) => api.post<Renewal>('/renewals/', data);
export const updateRenewal = (id: string, data: Partial<Renewal>) => api.patch<Renewal>(`/renewals/${id}/`, data);
export const deleteRenewal = (id: string) => api.delete(`/renewals/${id}/`);