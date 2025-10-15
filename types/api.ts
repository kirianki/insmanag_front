// types/api.ts

/**
 * ============================================================================
 * THIS IS THE SINGLE SOURCE OF TRUTH FOR API DATA SHAPES
 * ============================================================================
 * This file contains a complete TypeScript representation of the API schemas
 * described in `Insurance_Agency_Frontend_Blueprint.md`.
 *
 * It is structured to be clear, maintainable, and easily expandable.
 * Every interface and type alias should directly correspond to a schema or
 * an enum in the backend API specification.
 */

// ============================================================================
// --- SECTION 1: ENUMS ---
// String literal types for fields with a fixed set of choices.
// ============================================================================

export type ClaimStatus = 'FNOL' | 'UNDER_REVIEW' | 'AWAITING_DOCS' | 'APPROVED' | 'SETTLED' | 'REJECTED' | 'CLOSED';
export type KycStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL_SENT' | 'CONVERTED' | 'LOST';
export type PreferredContactMethod = 'PHONE' | 'EMAIL' | 'WHATSAPP';
export type PayoutBasis = 'AGENCY_COMMISSION' | 'TOTAL_PREMIUM';
export type PayoutBatchStatus = 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type PolicyInstallmentStatus = 'PENDING' | 'PAID' | 'OVERDUE';
export type PolicyStatus = 'AWAITING_PAYMENT' | 'PAID_PENDING_ACTIVATION' | 'ACTIVE' | 'ACTIVE_INSTALLMENT' | 'LAPSED' | 'EXPIRED' | 'CANCELLED';
export type ProviderCommissionType = 'NEW_BUSINESS' | 'RENEWAL';
export type StaffCommissionStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'BATCHED' | 'PAID' | 'REVERSED';
export type StaffCommissionType = 'PAYOUT' | 'UPLINE' | 'BONUS' | 'CLAWBACK';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type LeadSource = 'WEBSITE' | 'REFERRAL' | 'WALK_IN' | 'COLD_CALL' | 'OTHER';

// ============================================================================
// --- SECTION 2: NESTED & UTILITY SCHEMAS ---
// Small, reusable object shapes often nested within larger models.
// ============================================================================

// A generic structure for ChoiceFields from Django REST Framework
export interface Choice<T> {
  value: T;
  label: string;
}

export interface UserProfile {
  phone_number?: string;
  profile_picture?: string; // uri
  bio?: string;
}

export interface UserNested {
  id: string; // uuid
  email: string;
  first_name?: string;
  last_name?: string;
}

export interface AgencyNested {
  id: string; // uuid
  agency_name: string;
  agency_code: string;
}

export interface BranchNested {
    id: string; // uuid
    branch_name: string;
    branch_code?: string;
}

export interface InsuranceProviderNested {
    id: string; // uuid
    name: string;
    short_name?: string;
}

export interface PolicyTypeNested {
    id: string; // uuid
    name: string;
}

// ============================================================================
// --- SECTION 3: CORE DATA MODELS ---
// The main resources of the application, corresponding to database models.
// ============================================================================

/**
 * ============================================================================
 * --- ADDED/CORRECTED SCHEMAS FOR STAFF MANAGEMENT ---
 * ============================================================================
 */

/**
 * Represents a single permission in the system
 */
export interface Permission {
  readonly id: number;
  name: string;
  codename: string;
}

/**
 * Represents a role with associated permissions
 */
export interface Role {
  readonly id: number;
  name: string;
  readonly permissions: Permission[];
}

export interface User {
  id: string; // uuid
  email: string;
  first_name?: string;
  last_name?: string;
  password?: string; // Write-only
  agency?: string; // uuid
  branch?: string; // uuid
  manager?: string; // uuid
  profile: UserProfile;
  groups?: any[]; // Define if needed
  readonly roles: Role[];
  agency_detail: AgencyNested;
  branch_detail: BranchNested;
}

export interface Agency {
  id: string; // uuid
  agency_name: string;
  agency_code: string;
  mpesa_shortcode?: string;
  branches: AgencyBranch[];
}

export interface AgencyBranch {
  id: string; // uuid
  branch_name: string;
  branch_code?: string;
  address?: string;
  city?: string;
  agency: string; // uuid
}

export interface CustomerDocument {
  id: string; // uuid
  // This new field is expected from the /documents/ endpoint
  customer_detail?: { 
    id: string;
    name: string;
  }; 
  customer: string; // The customer UUID is still needed for actions
  document_type: string;
  file: string; // uri
  verification_status: Choice<VerificationStatus>;
  verified_by?: UserNested;
  created_at: string; // date-time
}

export interface Customer {
  id: string; // uuid
  customer_number: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  id_number?: string;
  assigned_agent: UserNested;
  kyc_status: Choice<KycStatus>;
  kyc_verified_by?: UserNested;
  agency: string; // uuid
  agency_name: string;
  branch: string; // uuid
  branch_name: string;
  documents: CustomerDocument[];
  created_at: string; // date-time
}

export interface PolicyInstallment {
  id: string; // uuid
  due_date: string; // date
  amount: string; // decimal
  status?: PolicyInstallmentStatus;
  status_display: string;
  paid_on?: string; // date
  transaction_reference?: string;
}

export interface Policy {
  id: string; // uuid
  policy_number: string;
  status: PolicyStatus;
  status_display: string;
  total_premium_amount: string; // decimal
  is_installment?: boolean;
  policy_start_date: string; // date
  policy_end_date: string; // date
  vehicle_registration_number?: string;
  insurance_certificate_number: string;
  // --- CORRECTED ---
  customer_detail: {
    id: string;
    name: string;
    phone: string;
  };
  agent_detail: UserNested;
  provider_detail: InsuranceProviderNested;
  policy_type_detail: PolicyTypeNested;
  customer: string; // uuid
  agent: string; // uuid
  provider: string; // uuid
  policy_type: string; // uuid
  installments: PolicyInstallment[];
  installment_plan?: { due_date: string; amount: string }[];
  created_at: string; // date-time
  updated_at: string; // date-time
}

export interface PolicyType {
  id: string; // uuid
  name: string;
  requires_vehicle_reg?: boolean;
  is_active?: boolean;
  agency: string; // uuid
  agency_name: string;
}

export interface ClaimDocument {
  id: string; // uuid
  document_type: string;
  file: string; // uri
  uploaded_by_email: string;
  created_at: string; // date-time
}

export interface Claim {
  id: string; // uuid
  claim_number: string;
  status: Choice<ClaimStatus>;
  status_display: string;
  date_of_loss: string; // date
  loss_description: string;
  estimated_loss_amount?: string; // decimal
  settled_amount: string; // decimal
  policy: string; // uuid
  claimant: string; // uuid
  policy_number: string;
  claimant_name: string;
  reported_by_email: string;
  documents: ClaimDocument[];
  created_at: string; // date-time
}

export interface Lead {
  id: string; // uuid
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  status?: LeadStatus;
  source?: Choice<LeadSource>;
  notes?: string;
  preferred_contact_method?: PreferredContactMethod;
  next_follow_up_at?: string; // date-time
  last_contacted_at?: string; // date-time
  tags?: string[];
  consent_marketing?: boolean;
  source_detail?: string;
  assigned_agent: UserNested;
  agency: string; // uuid
  agency_name: string;
  created_at: string; // date-time
  updated_at: string; // date-time
}

export interface CustomerPayment {
  id: string; // uuid
  policy: string; // uuid
  customer: string; // uuid
  amount: string; // decimal
  mpesa_reference: string;
  payment_date: string; // date-time
  policy_number: string;
  customer_name: string;
}

export interface PayoutBatch {
  id: string; // uuid
  status: Choice<PayoutBatchStatus>;
  created_at: string; // date-time
  initiated_by: string; // uuid
  agency: string; // uuid
  initiated_by_email: string;
  agency_name: string;
  total_amount: string; // decimal
  commission_count: number;
}

export interface ProviderCommissionStructure {
  id: string; // uuid
  provider: string; // uuid
  policy_type: string; // uuid
  commission_type: ProviderCommissionType;
  rate_percentage: string; // decimal
}

export interface StaffCommissionRule {
  id: string; // uuid
  user: string; // uuid
  policy_type?: string; // uuid
  payout_basis: PayoutBasis;
  rate_percentage: string; // decimal
}

export interface StaffCommission {
  id: string; // uuid
  agent: string; // uuid
  policy: string; // uuid
  commission_type: Choice<StaffCommissionType>;
  commission_amount: string; // decimal
  status?: StaffCommissionStatus;
  payout_batch: string; // uuid
  created_at: string; // date-time
  agent_email: string;
  policy_number: string;
}

export interface InsuranceProviderList {
  readonly id: string;
  name: string;
  short_name: string;
  is_active: boolean;
  phone_number: string;
  email: string;
}

export interface InsuranceProvider {
  readonly id: string;
  name: string;
  short_name: string;
  registration_number: string;
  is_active: boolean;
  email: string;
  phone_number: string;
  alternative_phone: string;
  fax_number: string;
  website: string;
  physical_address: string;
  city: string;
  postal_code: string;
  country: string;
  postal_address: string;
  contact_person_name: string;
  contact_person_email: string;
  contact_person_phone: string;
  claims_email: string;
  claims_phone: string;
  commission_rate: string | null;
  notes: string;
  logo: string | null;
}

export interface Notification {
  id: string; // uuid
  message: string;
  is_read?: boolean;
  policy: string; // uuid
  created_at: string; // date-time
}

export interface Renewal {
  id: string; // uuid
  customer: string; // uuid
  customer_name: string;
  created_by: UserNested;
  current_insurer: string;
  policy_type_description: string;
  renewal_date: string; // date
  premium_estimate?: string; // decimal
  notes?: string;
}

export interface SystemLog {
  id: number;
  agency: string; // uuid
  agency_name: string;
  branch: string; // uuid
  branch_name: string;
  user: string; // uuid
  user_email: string;
  action_type: string;
  details: object;
  ip_address: string;
  created_at: string; // date-time
}

// ============================================================================
// --- SECTION 4: PAGINATED RESPONSES ---
// ============================================================================

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type PaginatedAgencyList = PaginatedResponse<Agency>;
export type PaginatedAgencyBranchList = PaginatedResponse<AgencyBranch>;
export type PaginatedClaimList = PaginatedResponse<Claim>;
export type PaginatedClaimDocumentList = PaginatedResponse<ClaimDocument>;
export type PaginatedCustomerList = PaginatedResponse<Customer>;
export type PaginatedCustomerDocumentList = PaginatedResponse<CustomerDocument>;
export type PaginatedCustomerPaymentList = PaginatedResponse<CustomerPayment>;
export type PaginatedInsuranceProviderList = PaginatedResponse<InsuranceProviderList>;
export type PaginatedLeadList = PaginatedResponse<Lead>;
export type PaginatedNotificationList = PaginatedResponse<Notification>;
export type PaginatedPayoutBatchList = PaginatedResponse<PayoutBatch>;
export type PaginatedPolicyList = PaginatedResponse<Policy>;
export type PaginatedPolicyInstallmentList = PaginatedResponse<PolicyInstallment>;
export type PaginatedPolicyTypeList = PaginatedResponse<PolicyType>;
export type PaginatedProviderCommissionStructureList = PaginatedResponse<ProviderCommissionStructure>;
export type PaginatedRenewalList = PaginatedResponse<Renewal>;
export type PaginatedRoleList = PaginatedResponse<Role>;
export type PaginatedStaffCommissionList = PaginatedResponse<StaffCommission>;
export type PaginatedStaffCommissionRuleList = PaginatedResponse<StaffCommissionRule>;
export type PaginatedSystemLogList = PaginatedResponse<SystemLog>;
export type PaginatedUserList = PaginatedResponse<User>;

// ============================================================================
// --- SECTION 5: DASHBOARD & LIST VIEW SCHEMAS ---
// ============================================================================

export interface UnpaidItem {
  item_id: string;
  item_type: 'POLICY' | 'INSTALLMENT';
  policy_number: string;
  customer_name: string;
  amount_due: string;
  due_date: string;
}

export interface SimulatePaymentRequest {
  item_id: string;
  item_type: 'POLICY' | 'INSTALLMENT';
}

export interface SimulationResponse {
  message: string;
}

export interface PolicyList {
  id: string; // uuid
  policy_number?: string;
  status?: PolicyStatus;
  status_display: string;
  customer_name: string;
  provider_name: string;
  agent_name: string;
  total_premium_amount: string;
  is_installment?: boolean;
  policy_start_date: string;
  policy_end_date: string;
  created_at: string;
}

export interface PolicyFilterParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  status?: PolicyStatus;
  provider__id?: string;
  policy_type__id?: string;
  is_installment?: boolean;
}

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

export interface DashboardAnalytics {
  scope: {
    level: 'Agent' | 'Branch Manager' | 'Agency Admin';
    name: string;
    id: string; // uuid
  };
  kpis: {
    total_premium_written: number;
    policies_sold: number;
    commission_earned_approved: number;
    commission_earned_pending: number;
    lead_conversion_rate_percent: number;
    claims_filed_count: number;
    claims_total_value: number;
  };
  actionable_insights: {
    expiring_policies_in_30_days: {
      id: string;
      policy_number: string;
      customer_name: string;
      policy_end_date: string; // date
    }[];
  };
  recent_activity: {
    policies_sold: PolicyList[];
    claims_filed: any[];
  };
  filters_applied: object;
}

// ============================================================================
// --- SECTION 6: ACTION & FORM SCHEMAS ---
// ============================================================================

export interface MyTokenObtainPair {
  email: string;
  password?: string;
  access?: string;
  refresh?: string;
}

export interface TokenRefresh {
    refresh: string;
    access?: string;
}

export interface ChangePassword {
  old_password: string;
  new_password: string;
}

export interface AgencyOnboarding {
  agency_name: string;
  agency_code: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface SimulatePaymentResponse {
  policy_id: string;
  simulated_amount: string;
  currency: string;
  payment_due_date: string;
  message?: string;
}

export interface SettleClaimRequest {
  settled_amount: string;
}

export interface InstallmentPaymentRequest {
  paid_on: string;
  transaction_reference?: string;
}

export interface PolicyActivationRequest {
  insurance_certificate_number: string;
}