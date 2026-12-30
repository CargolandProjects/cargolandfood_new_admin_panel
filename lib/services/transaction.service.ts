import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { Pagination } from "./campaign.service";
import { OrderStatus } from "./order.service";
import { PromotionStatus } from "./promo.service";
import { ApiResponse, PaginationMeta } from "./vendor.service";

export type TransactionFilter =
  | "orders_generated"
  | "vendor_payouts"
  | "service_charges"
  | "discounts_spent"
  | "free_delivery_expenses";

export type TransactionStatusFilter = "ALL" | "COMPLETED" | "CANCELLED";

interface TransactionStats {
  totalOrder: number;
  totalOrderCompleted: number;
  totalOrderCancelled: number;
  totalVendorPayout: string;
  totalVendorPendingPayout: number;
  totalServiceCharge: string;
  totalServiceChargesCollected: number;
  totalDiscountSpent: string;
  totalAppliedDiscount: number;
  totalFreeDelivery: string;
  totalFreeDeliveryAcrossOrders: number;
}

interface DeliveryZone {
  id: string;
  city: string;
  state: string;
  userId: string;
  zoneId: string;
  country: string;
  placeId: string;
  latitude: string;
  provider: string;
  createdAt: string;
  longitude: string;
  updatedAt: string;
  newAddress: string | null;
  postalCode: string;
  addressLine1: string;
  addressLine2: string;
  instructions: string;
  setAddressDefault: boolean;
}

// Common fields shared across all transaction types
interface BaseTransaction {
  orderNumber: string;
  vendorName: string;
  createdAt: string;
  status: OrderStatus; // Could also be a union like "NEW" | "COMPLETED" | "CANCELLED"
}

// 1. Orders Generated
export interface OrdersGenerated extends BaseTransaction {
  customerName: string;
  totalItems: number;
  totalOrderValue: string;
}

// 2. Vendor Payouts
export interface VendorPayouts extends BaseTransaction {
  customerName: string;
  totalItems: number;
  totalOrderValue: string;
}

// 3. Service Charges (based on your earlier screenshot)
export interface ServiceCharges extends BaseTransaction {
  userName: string;
  subtotal: string;
  serviceFee: string;
}

export interface DiscountsSpent extends BaseTransaction {
  userName: string;
  subtotal: string;
  discountTotal: string;
}

// 4. Free Delivery Expenses (based on your earlier screenshot)
export interface FreeDeliveryExpenses extends BaseTransaction {
  deliveryZone: DeliveryZone;
  orderSubtotal: string;
  deliveryFeeWaived: string;
}

// 1. Create a union of all possible arrays
export type AnyTransactionData =
  | OrdersGenerated[]
  | VendorPayouts[]
  | ServiceCharges[]
  | DiscountsSpent[]
  | FreeDeliveryExpenses[];

export interface PromotionItem {
  id: string;
  menuItemId: string;
}

// 2. The promotion object
export interface VendorPromotion {
  id: string;
  isDiscount: boolean;
  percentageValue: number;
  status: PromotionStatus;
  startDate: string;
  endDate: string;
  activatedAt: string;
  items: PromotionItem[];
}

// 3. The main Vendor object
export interface ActivePromoVendor {
  id: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  businessCategory: string;
  businessAddress: string;
  businessName: string;
  profileImg: string;
  businessEmail: string;
  zoneId: string;
  isActive: boolean;
  createdAt: string; // ISO Date String
  promotions: VendorPromotion[];
  ratings: number;
  totalReviews: number;
}

type VendorPromoDataRes = ApiResponse<{
  status: string;
  message: string;
  data: ActivePromoVendor[];
  pagination: Pagination;
}>;

type TransactionsDataRes = ApiResponse<{
  status: string;
  message: string;
  data: AnyTransactionData; // 3. The data is now a union of all arrays
  meta: PaginationMeta;
}>;

type VendorPromoStats = {
  totalActivePromo: number;
  averagePromoPercent: number;
};

export type TrendType = "UP" | "DOWN" | "UNCHANGED";

// 1. Define the Metric shapes for the Summary
export interface MetricWithChange {
  value: number;
  change: number | null;
  trend: TrendType | null;
}

export interface MetricWithChangeType extends MetricWithChange {
  changeType: string; // e.g., "PERCENTAGE_POINTS"
}

export interface AnalyticsSummary {
  completedOrderValue: MetricWithChange;
  averageOrderValue: MetricWithChange;
  cancellationRate: MetricWithChangeType;
  discountRate: MetricWithChangeType;
}

// 2. Define the Chart Data shapes
export interface OrderValueChartData {
  date: string; // YYYY-MM-DD
  discounts: number;
  paidByCustomers: number;
}

export interface IncentiveSpendChartData {
  date: string; // YYYY-MM-DD
  discounts: number;
  freeDelivery: number;
}

// 3. Define the Vendor Performance shapes
export interface VendorPerformanceData {
  vendorId: string;
  vendorName: string;
  orders: number;
  completedOrders: number;
  orderValue: number;
  cancelRate: number;
  discountRate: number;
  freeDelivery: number;
}

export interface VendorPerformance {
  data: VendorPerformanceData[];
  pagination: Pagination;
}

// 4. The main Analytics Response Interface
export interface AnalyticsData {
  summary: AnalyticsSummary;
  orderValueChart: OrderValueChartData[];
  incentiveSpendChart: IncentiveSpendChartData[];
  vendorPerformance: VendorPerformance;
}

type AnalyticsDataRes = ApiResponse<{
  status: string;
  message: string;
  data: AnalyticsData;
}>;

export const transaction = {
  async getTransactionStats() {
    const res = await apiCall<ApiResponse<TransactionStats>>(
      API_ROUTES.transactions.transactionStats,
    );
    return res;
  },

  async getAllTransactions({
    page,
    limit,
    type,
    search,
    status,
  }: {
    page: number;
    limit: number;
    type: TransactionFilter;
    search?: string;
    status?: TransactionStatusFilter;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (type) params.append("type", type);
    if (search) params.append("search", search);
    if (status) params.append("status", status);

    const res = await apiCall<TransactionsDataRes>(
      `${API_ROUTES.transactions.allTransactions}?${params.toString()}`,
    );

    return res;
  },

  async getVendorPromoStats() {
    const res = await apiCall<ApiResponse<VendorPromoStats>>(
      API_ROUTES.transactions.vendorPromoStats,
    );
    return res;
  },

  async getVendorPromoData(page: number, limit: number, search: string) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);

    const res = await apiCall<VendorPromoDataRes>(
      `${API_ROUTES.transactions.vendorPromoData}?${params.toString()}`,
    );

    return res;
  },

  async getAnalyticsData({
    page,
    limit,
    date,
    year,
    month,
    day,
  }: {
    page: number;
    limit: number;
    day?: string;
    month?: string;
    year?: string;
    date?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (day) params.append("day", day);
    if (month) params.append("month", month);
    if (year) params.append("year", year);
    if (date) params.append("date", date);

    const res = await apiCall<AnalyticsDataRes>(
      `${API_ROUTES.transactions.analyticsData}?${params.toString()}`,
    );

    return res;
  },
};
