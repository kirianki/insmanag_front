// services/renewalService.ts

import { api } from '@/lib/api';
import { PaginatedRenewalList, Renewal } from '@/types/api';

export interface RenewalFilterParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  customer?: string;
}

export const getRenewals = (params: RenewalFilterParams = {}) =>
  api.get<PaginatedRenewalList>('/renewals/', { params });

export const createRenewal = (data: Partial<Renewal>) =>
  api.post<Renewal>('/renewals/', data);

export const updateRenewal = (id: string, data: Partial<Renewal>) =>
  api.patch<Renewal>(`/renewals/${id}/`, data);

export const deleteRenewal = (id: string) =>
  api.delete(`/renewals/${id}/`);