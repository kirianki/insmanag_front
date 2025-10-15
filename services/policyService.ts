// lib/services/policyService.ts

import { api } from '@/lib/api';
import { 
  InstallmentPaymentRequest, 
  PaginatedPolicyInstallmentList, 
  PaginatedPolicyList, 
  PaginatedPolicyTypeList, 
  Policy, 
  PolicyActivationRequest, 
  PolicyInstallment, 
  PolicyType,
  UnpaidItem,
  SimulatePaymentRequest,
  SimulationResponse,
  PolicyStatus,
  Customer,
  User,
  InsuranceProvider,
  PaginatedCustomerList,
  PaginatedUserList,
  PaginatedInsuranceProviderList,
  InsuranceProviderList
} from '@/types/api';

// ===================================
// --- Policies ---
// ===================================

export interface PolicyFilterParams {
  page?: number;
  search?: string;
  ordering?: string;
  customer?: string;
  page_size?: number;
  status?: PolicyStatus;
  provider__id?: string;
  policy_type__id?: string;
  is_installment?: boolean;
  agent__id?: string;
  branch__id?: string;
  // --- NEW FILTERS ADDED ---
  policy_end_date__gte?: string; // Greater than or equal to (YYYY-MM-DD)
  policy_end_date__lte?: string; // Less than or equal to (YYYY-MM-DD)
  has_vehicle_registration?: boolean;
}

export interface ExtendedPolicyFilterParams extends PolicyFilterParams {}

export const getPolicies = (params: PolicyFilterParams = {}) => {
  console.log('Fetching policies with params:', params);
  return api.get<PaginatedPolicyList>('/policies/', { params });
};

export const getPoliciesExtended = (params: ExtendedPolicyFilterParams = {}) => {
  console.log('Fetching extended policies with params:', params);
  return api.get<PaginatedPolicyList>('/policies/', { params });
};

export const getPolicyById = (id: string) => {
  console.log('Fetching policy by ID:', id);
  return api.get<Policy>(`/policies/${id}/`);
};

export interface CreatePolicyRequest {
  customer: string;
  agent: string;
  provider: string;
  policy_type: string;
  total_premium_amount: string;
  policy_start_date: string;
  policy_end_date: string;
  vehicle_registration_number?: string;
  is_installment?: boolean;
  installment_plan?: Array<{
    due_date: string;
    amount: string;
  }>;
}

export const createPolicy = (data: Partial<Policy>) => 
  api.post<Policy>('/policies/', data);

export const createPolicyEnhanced = (data: CreatePolicyRequest) => 
  api.post<Policy>('/policies/', data);

export const updatePolicy = (id: string, data: Partial<Policy>) => {
  console.log('Updating policy:', id, data);
  return api.patch<Policy>(`/policies/${id}/`, data);
};

export const updatePolicyStatus = (id: string, status: PolicyStatus, cancellation_reason?: string) => {
  console.log('Updating policy status:', id, status);
  return api.patch<Policy>(`/policies/${id}/`, { 
    status, 
    cancellation_reason 
  });
};

export const deletePolicy = (id: string) => 
  api.delete(`/policies/${id}/`);

export const activatePolicy = (id: string, data: PolicyActivationRequest) => 
  api.post<Policy>(`/policies/${id}/activate/`, data);

export interface EnhancedPolicyActivationRequest extends PolicyActivationRequest {
  policy_start_date?: string;
  policy_end_date?: string;
}

export const activatePolicyEnhanced = (id: string, data: EnhancedPolicyActivationRequest) => {
  console.log('Activating policy:', id, data);
  return api.post<Policy>(`/policies/${id}/activate/`, data);
};
  
export const getRecentPolicies = (limit: number = 5) => {
  return api.get<PaginatedPolicyList>('/policies/', { 
    params: { 
      ordering: '-created_at',
      page_size: limit 
    } 
  });
};

export const getPolicyStatistics = () => 
  api.get('/policies/statistics/');

// ===================================
// --- Installments ---
// ===================================

export const getInstallmentsForPolicy = (policyId: string, page = 1) => 
  api.get<PaginatedPolicyInstallmentList>(`/policies/${policyId}/installments/`, { params: { page } });

export const recordInstallmentPayment = (policyId: string, installmentId: string, data: InstallmentPaymentRequest) => 
  api.post<PolicyInstallment>(`/policies/${policyId}/installments/${installmentId}/pay/`, data);

export const getInstallmentById = (policyId: string, installmentId: string) => 
  api.get<PolicyInstallment>(`/policies/${policyId}/installments/${installmentId}/`);

// ===================================
// --- Policy Types (scoped to Agency) ---
// ===================================

export const getPolicyTypes = (agencyId: string, page?: number) => {
  return api.get<PaginatedPolicyTypeList>(`/agencies/${agencyId}/policy-types/`, { 
    params: { page } 
  });
};

export const getPolicyTypesExtended = (agencyId: string, params?: { page?: number; is_active?: boolean; page_size?: number }) => {
  return api.get<PaginatedPolicyTypeList>(`/agencies/${agencyId}/policy-types/`, { 
    params 
  });
};

export const createPolicyType = (agencyId: string, data: Partial<PolicyType>) => 
  api.post<PolicyType>(`/agencies/${agencyId}/policy-types/`, data);

export const updatePolicyType = (agencyId: string, typeId: string, data: Partial<PolicyType>) => 
  api.patch<PolicyType>(`/agencies/${agencyId}/policy-types/${typeId}/`, data);

export const deletePolicyType = (agencyId: string, typeId: string) => 
  api.delete(`/agencies/${agencyId}/policy-types/${typeId}/`);

// =======================================================
// --- Unpaid Items & Unified Payment Simulation ---
// =======================================================

export interface UnpaidItemsFilterParams {
  search?: string;
  ordering?: string;
  item_type?: 'POLICY' | 'INSTALLMENT';
}

export const getUnpaidItems = (params: UnpaidItemsFilterParams = {}) => {
  return api.get<UnpaidItem[]>('/unpaid-items/', { params });
};

export const simulatePayment = (data: SimulatePaymentRequest) => {
  return api.post<SimulationResponse>('/unpaid-items/simulate-payment/', data);
};

// ===================================
// --- Insurance Providers ---
// ===================================

export const getInsuranceProviders = (params?: { is_active?: boolean; search?: string; page_size?: number }) => 
  api.get<PaginatedInsuranceProviderList>('/insurance-providers/', { params });

export const getInsuranceProviderById = (id: string) => 
  api.get<InsuranceProvider>(`/insurance-providers/${id}/`);

// ===================================
// --- Dropdown Data Services ---
// ===================================

export interface DropdownData {
  customers: Customer[];
  agents: User[];
  providers: InsuranceProviderList[];
  policyTypes: PolicyType[];
}

export const getCreatePolicyDropdownData = async (agencyId: string): Promise<DropdownData> => {
  try {
    console.log("Fetching dropdown data for agency:", agencyId);
    
    const results = await Promise.allSettled([
      getCustomers({ agency_id: agencyId, page_size: 100 }),
      getUsers({ agency: agencyId, page_size: 100 }),
      getInsuranceProviders({ is_active: true, page_size: 100 }),
      getPolicyTypesExtended(agencyId, { page_size: 100, is_active: true })
    ]);

    const getDataFromResult = <T>(result: PromiseSettledResult<any>, index: number): T[] => {
      if (result.status === 'fulfilled' && result.value.data) {
        return result.value.data.results || [];
      }
      if (result.status === 'rejected') {
        console.error(`API call ${index} failed:`, result.reason?.message || result.reason);
      }
      return [];
    };

    const dropdownData = {
      customers: getDataFromResult<Customer>(results[0], 0),
      agents: getDataFromResult<User>(results[1], 1),
      providers: getDataFromResult<InsuranceProviderList>(results[2], 2),
      policyTypes: getDataFromResult<PolicyType>(results[3], 3),
    };

    console.log("Final dropdown data:", dropdownData);
    return dropdownData;

  } catch (error) {
    console.error('Error in getCreatePolicyDropdownData:', error);
    return {
      customers: [],
      agents: [],
      providers: [],
      policyTypes: []
    };
  }
};

export const getCustomers = (params?: { agency_id?: string; page_size?: number; search?: string }) => 
  api.get<PaginatedCustomerList>('/customers/', { params });

export const getUsers = (params?: { agency?: string; page_size?: number; search?: string }) => 
  api.get<PaginatedUserList>('/accounts/users/', { params });

export const getAgencyUsers = (agencyId: string, params?: { page_size?: number; search?: string }) => 
  api.get<PaginatedUserList>('/accounts/users/', { 
    params: { 
      ...params,
      agency: agencyId
    } 
  });

// ===================================
// --- Customer Services ---
// ===================================

export const getCustomerById = (id: string) => 
  api.get<Customer>(`/customers/${id}/`);

export const createCustomer = (data: Partial<Customer>) => 
  api.post<Customer>('/customers/', data);

export const updateCustomer = (id: string, data: Partial<Customer>) => 
  api.patch<Customer>(`/customers/${id}/`, data);

// ===================================
// --- Quick Create Services ---
// ===================================

export interface QuickCreateCustomerRequest {
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  id_number?: string;
}

export const quickCreateCustomer = (data: QuickCreateCustomerRequest) => 
  api.post<Customer>('/customers/', data);

// ===================================
// --- Export everything ---
// ===================================

export default {
  getPolicies,
  getPoliciesExtended,
  getPolicyById,
  createPolicy,
  createPolicyEnhanced,
  updatePolicy,
  updatePolicyStatus,
  deletePolicy,
  activatePolicy,
  activatePolicyEnhanced,
  getRecentPolicies,
  getPolicyStatistics,
  getInstallmentsForPolicy,
  recordInstallmentPayment,
  getInstallmentById,
  getPolicyTypes,
  getPolicyTypesExtended,
  createPolicyType,
  updatePolicyType,
  deletePolicyType,
  getUnpaidItems,
  simulatePayment,
  getInsuranceProviders,
  getInsuranceProviderById,
  getCreatePolicyDropdownData,
  getCustomers,
  getUsers,
  getAgencyUsers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  quickCreateCustomer,
};
