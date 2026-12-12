import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse, PaginatedRes, PaginationMeta } from "./vendor.service";

export type TransactionFilter =
  | "orders_generated"
  | "vendor_payouts"
  | "service_charges"
  | "discounts_spent"
  | "free_delivery_expenses";

// Enums for status fields
export type OrderStatus =
  | "NEW"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "ASSIGN_TO_RIDER"
  | "RIDER_ACCEPTED"
  | "PICKUP_ORDER" // Rider picked up order
  | "RIDER_OUTSIDE"
  | "PICKUP" // completed for pickup
  | "DELIVERED"
  | "CANCELLED";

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

export const transaction = {
  async getTransactionStats() {
    const res = await apiCall<ApiResponse<TransactionStats>>(
      API_ROUTES.transactions.transactionStats,
    );
    return res;
  },

  async getAllTransactions(
    page: number,
    limit: number,
    type: TransactionFilter,
  ) {
    const params = `page=${page}&limit=${limit}&type=${type}`;

    const res = await apiCall<TransactionsDataRes>(
      `${API_ROUTES.transactions.allTransactions}?${params}`,
    );

    return res;
  },

  async getVendorDiscountsStats() {
    const res = await apiCall<ApiResponse<VendorPromoStats>>(
      API_ROUTES.campaigns.vendorDiscountsStats,
    );
    return res;
  },
};
