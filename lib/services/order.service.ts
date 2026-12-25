import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { AddonItem, AddressSnapshot } from "../api/orders";
import { ApiResponse, PaginationMeta } from "./vendor.service";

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

type OrderTrend = {
  currentCount: number;
  previousCount: number;
  change: number;
  percentage: number;
  direction: "UP" | "DOWN" | "NEUTRAL";
  period: string;
  timeAgo: string;
};

type OrderStat = {
  count: number;
  trend: OrderTrend;
};

type OrderStats = {
  totalOrders: OrderStat;
  ongoingOrders: OrderStat;
  cancelledOrders: OrderStat;
  completedOrders: OrderStat;
  totalRevenue: number;
  totalIncome: number;
  totalRepayment: number;
  changePercent: number;
  totalUsers: number;
};

export interface OrderItem {
  id: string;
  orderId: string;
  menuId: string;
  menuImg: string;
  menuName: string;
  description: string;
  unitPrice: string;
  quantity: number;
  discountApplied: string;
  totalPrice: string;
  createdAt: string;
  addonItem: AddonItem[];
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userImg: string;
  vendorId: string;
  riderId: string | null;
  vendorName: string;
  vendorAddress: string;
  vendorAddress2: string;
  noteToRider: string | null;
  noteToRestaurant: string | null;
  cartId: string;
  deliveryType: string;
  addressSnapshot: AddressSnapshot;
  userContact: string;
  vendorContact: string | null;
  distanceKm: number | null;
  paymentReference: string | null;
  couponCode: string | null;
  isCoupon: boolean;
  status: OrderStatus;
  isAssignedToRider: boolean;
  paymentStatus: string;
  checkoutSessionId: string | null;
  subtotal: string;
  discountTotal: string;
  deliveryFee: string;
  isFreeDelivery: boolean;
  freeDeliveryDiscount: string;
  serviceFee: string;
  total: string;
  appliedDiscounts: unknown | null;
  estimationTime: string | null;
  acceptedAt: string | null;
  preparedAt: string | null;
  readyAt: string | null;
  assignedAt: string | null;
  pickedupAt: string | null;
  pickupAt: string | null;
  riderOutsideAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  items: OrderItem[];
}

type OrderStatsRes = ApiResponse<{
  status: string;
  message: string;
  data: OrderStats;
}>;

type AllOrdersRes = ApiResponse<{
  status: string;
  message: string;
  data: Order[];
  meta: PaginationMeta;
}>;

export const order = {
  async getOrdersStats() {
    const res = await apiCall<OrderStatsRes>(API_ROUTES.orders.orderStats);
    return res;
  },

  async getAllOrders({
    page,
    limit,
    search,
    status,
  }: {
    page: number;
    limit: number;
    search?: string;
    status?: OrderStatus;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);
    if (status) params.append("status", status);

    const res = await apiCall<AllOrdersRes>(
      `${API_ROUTES.orders.getAllOrders}?${params.toString()}`,
    );
    return res;
  },
};
