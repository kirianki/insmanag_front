// services/documentService.ts

import { api } from '@/lib/api';
import { CustomerDocument, PaginatedResponse, VerificationStatus } from '@/types/api';

// Define a filter interface for fetching documents
export interface DocumentFilterParams {
  page?: number;
  page_size?: number;
  ordering?: string;
  verification_status?: VerificationStatus; // e.g., 'PENDING'
  customer__id?: string; // To get documents for a specific customer
}

// NOTE: This is the ideal endpoint we are building for.
// It assumes the backend will provide an endpoint to get all documents.
export const getDocuments = (params: DocumentFilterParams = {}) => {
  // The endpoint might be /documents/ or /customer-documents/, adjust as needed
  return api.get<PaginatedResponse<CustomerDocument>>('/documents/', { params });
};

/**
 * Verifies a specific customer document.
 * This function already exists in customerService, but it's good to have it here too.
 */
export const verifyDocument = (customerId: string, documentId: string) => {
  return api.post<CustomerDocument>(`/customers/${customerId}/documents/${documentId}/verify/`, {});
};

/**
 * Rejects a specific customer document.
 */
export const rejectDocument = (customerId: string, documentId: string) => {
  return api.post<CustomerDocument>(`/customers/${customerId}/documents/${documentId}/reject/`, {});
};