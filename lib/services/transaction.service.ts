import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse, PaginatedRes, PaginationMeta } from "./vendor.service";

export type TransactionFilter =
  | "orders_generated"
  | "vendor_payouts"
  | "service_charges"
  | "discounts_spent"
  | "free_delivery_expenses";

interface TransactionStats {
  totalOrder: number;
  totalOrderCompleted: number;
  totalOrderCancelled: number;
  totalVendorPayout: number;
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
  status: string; // Could also be a union like "NEW" | "COMPLETED" | "CANCELLED"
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

// This maps the string filter to the specific Type
export type TransactionResponseMap = {
  orders_generated: OrdersGenerated[];
  vendor_payouts: VendorPayouts[];
  service_charges: ServiceCharges[];
  discounts_spent: DiscountsSpent[];
  free_delivery_expenses: FreeDeliveryExpenses[];
};

export const transaction = {
  async getTransactionStats() {
    const res = await apiCall<ApiResponse<TransactionStats>>(
      API_ROUTES.transactions.transactionStats,
    );
    return res;
  },

  // Added the generic <T> here to tie the filter to the response type
  async getAllTransactions<T extends TransactionFilter>(
    page: number,
    limit: number,
    type: T, // type is now strictly tied to the filter strings,
  ): Promise<
    ApiResponse<{
      status: string;
      message: string;
      data: TransactionResponseMap[T];
      meta: PaginationMeta;
    }>
  > {
    const params = `page=${page}&limit=${limit}&type=${type}`;

    const res = await apiCall<
      ApiResponse<{
        status: string;
        message: string;
        data: TransactionResponseMap[T];
        meta: PaginationMeta;
      }>
    >(`${API_ROUTES.transactions.allTransactions}?${params}`);
    return res;
  },
};
