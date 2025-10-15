// services/claimService.ts

import { api } from '@/lib/api';
import { 
  Claim, 
  PaginatedClaimList, 
  ClaimDocument, 
  SettleClaimRequest, 
  ClaimStatus,
  PaginatedClaimDocumentList
} from '@/types/api';

// ===================================
// --- Claim Filters ---
// ===================================

/**
 * Defines the query parameters that can be used to filter claims.
 */
export interface ClaimFilterParams {
  page?: number;
  page_size?: number;
  search?: string;       // For searching by policy #, claimant name, etc.
  ordering?: string;     // e.g. "-created_at"
  claimant?: string;     // UUID of the claimant (customer)
  status?: ClaimStatus;  // Filter by claim status
}

// ===================================
// --- Claims ---
// ===================================

/**
 * Fetches a paginated list of claims with optional filters.
 */
export const getClaims = (params: ClaimFilterParams = {}) => {
  return api.get<PaginatedClaimList>('/claims/claims/', { params });
};

/**
 * Fetches a single claim by its ID.
 */
export const getClaimById = (id: string) => {
  if (!id) return Promise.reject(new Error('Claim ID is required'));
  return api.get<Claim>(`/claims/claims/${id}/`);
};

/**
 * Creates a new claim (FNOL - First Notice of Loss).
 */
export const createClaim = (data: Partial<Claim>) => {
  return api.post<Claim>('/claims/claims/', data);
};

/**
 * Updates an existing claim.
 */
export const updateClaim = (id: string, data: Partial<Claim>) => {
  return api.patch<Claim>(`/claims/claims/${id}/`, data);
};

/**
 * Deletes a claim by ID.
 */
export const deleteClaim = (id: string) => {
  return api.delete(`/claims/claims/${id}/`);
};

// ===================================
// --- Claim Actions ---
// ===================================

/**
 * Approves a claim.
 */
export const approveClaim = (id: string) => {
  return api.post<Claim>(`/claims/claims/${id}/approve/`, {});
};

/**
 * Rejects a claim.
 */
export const rejectClaim = (id: string) => {
  return api.post<Claim>(`/claims/claims/${id}/reject/`, {});
};

/**
 * Settles an approved claim with final settlement details.
 */
export const settleClaim = (id: string, data: SettleClaimRequest) => {
  return api.post<Claim>(`/claims/claims/${id}/settle/`, data);
};

// ===================================
// --- Claim Documents ---
// ===================================

/**
 * Fetches documents associated with a claim.
 */
export const getClaimDocuments = (claimId: string) => {
  return api.get<PaginatedClaimDocumentList>(`/claims/claims/${claimId}/documents/`);
};

/**
 * Uploads a new document for a claim.
 */
export const uploadClaimDocument = (claimId: string, formData: FormData) => {
  return api.post<ClaimDocument>(`/claims/claims/${claimId}/documents/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/**
 * Deletes a specific document from a claim.
 */
export const deleteClaimDocument = (claimId: string, documentId: string) => {
  return api.delete(`/claims/claims/${claimId}/documents/${documentId}/`);
};
