import { CreateDispatcherData } from "@/app/(dashboard)/dispatcher-management/add-dispatcher/page";
import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { Pagination } from "./campaign.service";
import { ApiResponse } from "./vendor.service";
import { AddressSnapshot } from "../api/orders";

type TrendDirection = "UP" | "DOWN" | "NEUTRAL";

export type RiderStatus =
  | "PENDING"
  | "ACTIVE"
  | "REJECTED"
  | "SUSPENDED"
  | "ON_LEAVE";
type RiderGender = "Male" | "Female";
type IdentificationType = "NIN" | "BVN" | "PASSPORT";
type RiderType = "REGULAR" | "EXPRESS";

export type AdminApprovalStatus = "APPROVE" | "PENDING" | "REJECT";

export interface RiderAddress {
  id: string;
  zoneId: string;
  riderId: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude: string;
  longitude: string;
  placeId: string;
  provider: string;
  instructions: string;
  setAddressDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Rider {
  id: string;
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  zoneId: string;
  zoneName: string | null;
  gender: RiderGender;
  identification: IdentificationType;
  identificationNumber: string;
  identificationImg: string;
  vehicleType: string;
  guarantorName: string;
  guarantorNumber: string;
  role: string;
  riderType: RiderType;
  referralCode: string | null;
  totalDeliveredOrder: string;
  profileImg: string | null;
  selectBank: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  bankCode: string;
  systemNotification: boolean;
  isActive: boolean;
  isOnline: boolean;
  isLocationSet: boolean;
  canWithdraw: boolean;
  adminApproved: AdminApprovalStatus;
  adminId: string;
  rejectionReason: string | null;
  isSuspended: boolean;
  suspensionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

interface RiderById extends Rider {
  address: RiderAddress;
}

interface StatItem {
  count: number;
  change: number;
  direction: TrendDirection;
  label: string;
}

interface StatItemWithPercent extends Omit<StatItem, "change"> {
  changePercent: number;
}

export interface VendorTransaction {
  id: string;
  walletId: string;
  type: "DEBIT" | "CREDIT";
  amount: string;
  reference: string;
  description: string | null;
  orderId: string | null;
  status: "PAID" | "PENDING";
  createdAt: string;
}

type AllRiderRes = ApiResponse<{
  status: string;
  message: string;
  data: Rider[];
  pagination: Pagination;
}>;

type UpdateRiderStatusRes = ApiResponse<{
  status: string;
  message: string;
  data: Rider;
}>;

type RiderStatsRes = ApiResponse<{
  status: string;
  message: string;
  data: {
    totalDispatchers: StatItemWithPercent;
    activeDispatchers: StatItem;
    onDelivery: StatItem;
    totalDeliveries: StatItem;
  };
}>;

type RiderByIdRes = ApiResponse<{
  status: string;
  message: string;
  data: RiderById;
}>;

type RiderDetailsDashboardRes = ApiResponse<{
  status: string;
  message: string;
  data: {
    totalOrders: number;
    totalRevenue: {
      _sum: {
        total: string;
      };
    };
    successfullOrder: number;
    payment: {
      pendingPayout: {
        balance: string;
      };
      vendorTransactions: VendorTransaction[];
      totalPayout: number;
    };
  };
}>;

export const rider = {
  async riderStats() {
    const res = await apiCall<RiderStatsRes>(API_ROUTES.riders.riderStats);
    return res;
  },

  async allRiders({
    page,
    limit,
    search,
    status,
  }: {
    page: number;
    limit: number;
    search?: string;
    status?: RiderStatus;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);
    if (status) params.append("status", status);

    const res = await apiCall<AllRiderRes>(
      `${API_ROUTES.riders.allRiders}?${params.toString()}`,
    );
    return res;
  },

  async riderById(riderId: string) {
    const res = await apiCall<RiderByIdRes>(
      API_ROUTES.riders.riderById(riderId),
    );
    return res;
  },

  async riderDetailsDashboard(riderId: string) {
    const res = await apiCall<RiderDetailsDashboardRes>(
      API_ROUTES.riders.riderDetailsDashboard(riderId),
    );
    return res;
  },

  async allPendingRiders({
    page,
    limit,
    search,
  }: {
    page: number;
    limit: number;
    search?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);

    const res = await apiCall<AllRiderRes>(
      `${API_ROUTES.riders.allPendingRiders}?${params.toString()}`,
    );
    return res;
  },

  async allApprovedRiders({
    page,
    limit,
    search,
  }: {
    page: number;
    limit: number;
    search?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);

    const res = await apiCall<AllRiderRes>(
      `${API_ROUTES.riders.allApprovedRiders}?${params.toString()}`,
    );
    return res;
  },

  async allDeclinedRiders({
    page,
    limit,
    search,
  }: {
    page: number;
    limit: number;
    search?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);

    const res = await apiCall<AllRiderRes>(
      `${API_ROUTES.riders.allDeclinedRiders}?${params.toString()}`,
    );
    return res;
  },

  async registerRider(data: CreateDispatcherData) {
    const res = await apiCall<UpdateRiderStatusRes>(
      API_ROUTES.riders.registerRider,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
    return res;
  },
  async approveRider(riderId: string) {
    const res = await apiCall<UpdateRiderStatusRes>(
      API_ROUTES.riders.appproveRider(riderId),
      {
        method: "POST",
      },
    );
    return res;
  },

  async rejectRider(riderId: string) {
    const res = await apiCall<UpdateRiderStatusRes>(
      API_ROUTES.riders.rejectRider(riderId),
      {
        method: "POST",
      },
    );
    return res;
  },

  async suspendRider(riderId: string) {
    const res = await apiCall<UpdateRiderStatusRes>(
      API_ROUTES.riders.suspendRider(riderId),
      {
        method: "PATCH",
      },
    );
    return res;
  },
};
