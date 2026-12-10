import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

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

export const transaction = {
  async getTransactionStats() {
    const res = await apiCall<ApiResponse<TransactionStats>>(
      API_ROUTES.transactions.transactionStats,
    );
    return res;
  },
};
