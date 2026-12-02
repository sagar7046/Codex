// ─── Auth / User types ────────────────────────────────────────────────────────
export type UserRole = 'Admin' | 'Company' | 'Vendor';

export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  role: UserRole;
  vendorId: number | null;
  token: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  vendorId: number | null;
  vendorName: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface RegisterUserRequest {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  vendorId?: number;
}

export interface SelfRegisterVendorRequest {
  // account
  email: string;
  password: string;
  confirmPassword: string;
  // business
  companyName: string;
  contactPerson: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  gstNumber: string;
  pan: string;
  categoryId: number;
  notes?: string;
}

export interface SelfRegisterCompanyRequest {
  // account
  email: string;
  password: string;
  confirmPassword: string;
  // company profile
  fullName: string;
  companyName: string;
  designation: string;
  phone: string;
  companyAddress: string;
  city: string;
  state: string;
  gstNumber: string;
  industry: string;
}

export interface RegisterResponse {
  token: string;
  fullName: string;
  email: string;
  role: UserRole;
  userId: number;
  vendorId: number | null;
  expiresAt: string;
  message: string;
}

export interface UpdateUserRequest {
  fullName: string;
  isActive: boolean;
  newPassword?: string;
}

// ─── Existing types ───────────────────────────────────────────────────────────
export type VendorStatus = 'Active' | 'Inactive' | 'Blacklisted';
export type RFQStatus = 'Draft' | 'Sent' | 'Closed' | 'Awarded';
export type QuoteStatus = 'Submitted' | 'Shortlisted' | 'Awarded' | 'Rejected';
export type RFQVendorStatus = 'Invited' | 'Viewed' | 'QuoteSubmitted' | 'Declined';

export interface Category {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  vendorCount?: number;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
}

export interface Vendor {
  id: number;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  gstNumber: string;
  pan: string;
  categoryId: number;
  categoryName?: string;
  status: VendorStatus;
  rating: number;
  onboardedAt: string;
  notes?: string;
  totalQuotesSubmitted?: number;
  totalQuotesAwarded?: number;
}

export interface VendorQuoteHistory {
  quoteId: number;
  quoteNumber: string;
  rfqId: number;
  rfqNumber: string;
  rfqTitle: string;
  totalAmount: number;
  deliveryDays: number;
  status: QuoteStatus;
  submittedAt: string;
}

export interface VendorDetail extends Vendor {
  quoteHistory: VendorQuoteHistory[];
}

export interface CreateVendorRequest {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  gstNumber: string;
  pan: string;
  categoryId: number;
  status: VendorStatus;
  rating: number;
  notes?: string;
}

export interface RFQItem {
  id: number;
  rfqId?: number;
  itemName: string;
  description: string;
  quantity: number;
  unit: string;
  targetPrice: number;
  lineTotal?: number;
}

export interface RFQVendorInvitation {
  id: number;
  vendorId: number;
  vendorName: string;
  contactPerson: string;
  email: string;
  phone: string;
  rating: number;
  invitedAt: string;
  responseStatus: RFQVendorStatus;
  hasSubmittedQuote: boolean;
  quoteId?: number;
}

export interface RFQ {
  id: number;
  rfqNumber: string;
  title: string;
  description: string;
  requiredDate: string;
  status: RFQStatus;
  createdAt: string;
  updatedAt?: string;
  itemsCount: number;
  invitedVendorsCount: number;
  quotesCount: number;
  totalTargetPrice: number;
}

export interface RFQDetail extends RFQ {
  items: RFQItem[];
  invitedVendors: RFQVendorInvitation[];
  quotes: QuoteSummary[];
}

export interface CreateRFQItemRequest {
  itemName: string;
  description: string;
  quantity: number;
  unit: string;
  targetPrice: number;
}

export interface CreateRFQRequest {
  title: string;
  description: string;
  requiredDate: string;
  items: CreateRFQItemRequest[];
  invitedVendorIds: number[];
}

export interface QuoteItem {
  id: number;
  quoteId?: number;
  rfqItemId: number;
  itemName: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  targetPrice: number;
  variancePercentage?: number;
  notes?: string;
}

export interface QuoteSummary {
  id: number;
  vendorId: number;
  vendorName: string;
  vendorRating: number;
  quoteNumber: string;
  totalAmount: number;
  deliveryDays: number;
  validUntil: string;
  paymentTerms: string;
  status: QuoteStatus;
  submittedAt: string;
}

export interface Quote {
  id: number;
  rfqId: number;
  rfqNumber: string;
  rfqTitle: string;
  vendorId: number;
  vendorName: string;
  vendorEmail: string;
  vendorRating: number;
  quoteNumber: string;
  totalAmount: number;
  deliveryDays: number;
  validUntil: string;
  paymentTerms: string;
  notes: string;
  status: QuoteStatus;
  submittedAt: string;
  itemsCount: number;
}

export interface QuoteDetail extends Quote {
  items: QuoteItem[];
}

export interface CreateQuoteItemRequest {
  rfqItemId: number;
  unitPrice: number;
  quantity: number;
  notes?: string;
}

export interface CreateQuoteRequest {
  rfqId: number;
  vendorId: number;
  quoteNumber?: string;
  deliveryDays: number;
  validUntil: string;
  paymentTerms: string;
  notes?: string;
  items: CreateQuoteItemRequest[];
}

export interface ComparisonRFQItem {
  rfqItemId: number;
  itemName: string;
  description: string;
  quantity: number;
  unit: string;
  targetPrice: number;
  lowestOfferedUnitPrice: number;
  lowestVendorId: number;
}

export interface ComparisonItemPrice {
  rfqItemId: number;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  isLowest: boolean;
  varianceFromTarget: number;
}

export interface ComparisonVendorQuote {
  quoteId: number;
  vendorId: number;
  vendorName: string;
  vendorRating: number;
  quoteNumber: string;
  totalAmount: number;
  deliveryDays: number;
  paymentTerms: string;
  status: QuoteStatus;
  submittedAt: string;
  linePrices: ComparisonItemPrice[];
}

export interface QuoteComparisonMatrix {
  rfqId: number;
  rfqNumber: string;
  rfqTitle: string;
  requiredDate: string;
  rfqStatus: RFQStatus;
  items: ComparisonRFQItem[];
  vendorQuotes: ComparisonVendorQuote[];
  lowestGrandTotal: number;
  bestVendorId?: number;
  bestVendorName: string;
}

export interface VendorRevenueSummary {
  vendorId: number;
  companyName: string;
  categoryName: string;
  city: string;
  rating: number;
  status: VendorStatus;
  totalRevenue: number;
  dayRevenue: number;
  monthRevenue: number;
  yearRevenue: number;
  awardedContractsCount: number;
  totalQuotesCount: number;
  winRatePercentage: number;
}

export interface RevenuePeriodPoint {
  periodLabel: string;
  dateKey: string;
  revenue: number;
  awardedCount: number;
}

export interface VendorAwardedContract {
  quoteId: number;
  quoteNumber: string;
  rfqId: number;
  rfqNumber: string;
  rfqTitle: string;
  amount: number;
  deliveryDays: number;
  awardedDate: string;
  paymentTerms: string;
  itemsCount: number;
}

export interface VendorRevenueKpi {
  vendorId: number;
  vendorName: string;
  dayRevenue: number;
  monthRevenue: number;
  yearRevenue: number;
  totalRevenue: number;
  dayAwardedCount: number;
  monthAwardedCount: number;
  yearAwardedCount: number;
  totalAwardedCount: number;
  averageOrderValue: number;
  winRatePercentage: number;
  totalQuotesSubmitted: number;
  pendingQuotesCount: number;
  openRFQsCount: number;
  previousMonthRevenue: number;
  monthGrowthPercentage: number;
  dailyTrend: RevenuePeriodPoint[];
  monthlyTrend: RevenuePeriodPoint[];
  yearlyTrend: RevenuePeriodPoint[];
  recentAwardedContracts: VendorAwardedContract[];
}

export interface DashboardStats {
  totalVendors: number;
  activeVendors: number;
  totalRFQs: number;
  activeRFQs: number;
  draftRFQs: number;
  closedRFQs: number;
  awardedRFQs: number;
  totalQuotes: number;
  pendingQuotes: number;
  awardedQuotes: number;
  totalProcurementValueAwarded: number;
  recentRFQs: {
    id: number;
    rfqNumber: string;
    title: string;
    status: RFQStatus;
    requiredDate: string;
    quotesReceived: number;
    createdAt: string;
  }[];
  recentVendors: {
    id: number;
    companyName: string;
    city: string;
    categoryName: string;
    rating: number;
    status: VendorStatus;
    onboardedAt: string;
  }[];
  vendorRevenues: VendorRevenueSummary[];
}

// ─── Vendor Products Catalog Types ──────────────────────────────────────────
export interface VendorProduct {
  id: number;
  vendorId: number;
  vendorName: string;
  name: string;
  sku: string;
  description: string;
  category: string;
  unitPrice: number;
  unit: string;
  leadTimeDays: number;
  stockQuantity: number;
  specifications: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateVendorProductRequest {
  vendorId?: number;
  name: string;
  sku?: string;
  description?: string;
  category?: string;
  unitPrice: number;
  unit?: string;
  leadTimeDays?: number;
  stockQuantity?: number;
  specifications?: string;
  isActive?: boolean;
}

export interface UpdateVendorProductRequest extends CreateVendorProductRequest {
}
