import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

interface OrderStats {
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  totalIncome: number;
  totalRepayment: number;
  changePercent: number;
  totalUsers: number;
}

type OrderStatsRes = ApiResponse<{
  status: string;
  message: string;
  data: OrderStats;
}>;

export const order = {
  async getOrdersStats() {
    const res = await apiCall<OrderStatsRes>(API_ROUTES.orders.orderStats);
    return res;
  },
};
