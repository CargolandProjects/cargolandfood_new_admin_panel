import { CreateVendorData } from "@/app/(dashboard)/vendor-management/add-vendor/page";
import { apiCall } from "../api/client";
import { DashboardData } from "../api/dashboard";
import { API_ROUTES } from "../api/endpoints";
import { CreateMenuFormData } from "../schema/menu";
import { Order } from "./order.service";
import { Pagination } from "./campaign.service";

export type TransactionType = "CREDIT" | "DEBIT";

export type ApiResponse<T> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
};

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// This represents the inner "data" object from your API response
export interface PaginatedRes<T> {
  status: string;
  message: string;
  data: T; // T will be your array, e.g., OrdersGenerated[]
  meta: PaginationMeta;
  timestamp: string;
}

export interface VendorStats {
  totalVendor: number;
  totalActiveVendor: number;
  totalInactiveVendor: number;
  newlyJoinedVendor: number;
  pendingVendor: number;
}

export interface MenuItemAddon {
  id: string;
  name: string;
  price: string;
  addonImage: string | null;
  menuId: string;
  createdBy: string | null;
  createdAt: string;
  upddatedAt: string; // backend typo — kept as-is
}

export interface MenuItemSize {
  id: string;
  name: string;
  size: string;
  price: string;
  sizeImage?: string | null;
  menuId: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItemCategory {
  id: string;
  name: string;
  publishNow: boolean;
  vendorId: string | null;
  isActive: boolean;
  createdBy: string | null;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  uploadImageUrl: string;
  publicUrl: string;
  categoryId: string;
  vendorId: string;
  isMenuSet: boolean;
  outOfStock: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  addons?: MenuItemAddon[];
  sizes?: MenuItemSize[];
  category?: MenuItemCategory;
  PromotionItem?: unknown[];
}

interface Address {
  id: string;
  zoneId: string;
  vendorId: string;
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

interface WorkingHours {
  preparationTime: string;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
}

export interface Vendor {
  id: string;
  country: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  businessCategory: string;
  businessEmail: string;
  businessAddress: string;
  businessName: string;
  role: string;
  vendorType: string;
  verified: boolean;
  isBusinessDocumentCompleted: boolean;
  isPersonalIdCompleted: boolean;
  personalId: string;
  fileUrl: string;
  businessType: string;
  companyRegistrationNumber: string;
  taxId: string;
  isPreorder: boolean;
  isFavourite: boolean;
  isOpenNow: boolean;
  bankName: string;
  accountNumber: string;
  accountName: string;
  bankVerificationNumber: string;
  isProfileCompleted: boolean;
  isMenuSet: boolean;
  isGrocerySet: boolean;
  isOperationsConfigured: boolean;
  isBankAdded: boolean;
  golive: boolean;
  isLocationSet: boolean;
  isOnline: boolean;
  isActive: boolean;
  adminId: string | null;
  rejectionReason: string | null;
  isSuspended: boolean;
  suspensionReason: string | null;
  cuisineType: string;
  socialAccount: string;
  profileImg: string;
  zoneId: string | null;
  latitude: number | null;
  longitude: number | null;
  totalOrder: number;
  adminApproved: string;
  createdAt: string;
  updatedAt: string;
  review: [];
  address: Address[];
  workingHours: WorkingHours[];
}

export interface VendorTransaction {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: string;
  reference: string;
  description: string | null;
  orderId: string | null;
  status: "PENDING" | "PAID";
  createdAt: string;
}

export interface VendorPaymentStats {
  pendingPayout: {
    balance: string | null;
  };
  vendorTransactions: VendorTransaction[];
  totalPayout: number;
}

export interface VendorDashboardStats {
  totalOrders: number;
  totalRevenue: {
    _sum: {
      total: string | null;
    };
  };
  completedOrder: number;
  payment: VendorPaymentStats;
  orders: Omit<Order, "items">[];
  pagination: Pagination;
}

// The specific shape of the "data" object inside your API response
export interface VendorManagementDashboardData {
  status: string;
  message: string;
  data: VendorDashboardStats;
}

type CreateMenuData = CreateMenuFormData & { createdBy: string };

export interface VendorListVendor extends Omit<
  Vendor,
  "review" | "address" | "workingHours"
> {
  revenue: number;
  totalOrders: number;
  pendingPayout: number;
  rating: number;
  totalReviews: number;
}

export type AllVendorStatsRes = ApiResponse<{
  status: string;
  message: string;
  data: VendorStats;
}>;

export type VendorListRes = ApiResponse<{
  status: string;
  message: string;
  data: VendorListVendor[];
  pagination: Pagination;
}>;

type CreateMenuRes = ApiResponse<{
  message: string;
  data: MenuItem;
}>;

export type GetVendorRes = ApiResponse<Vendor>;

type VendorMenu = ApiResponse<{
  message: string;
  data: MenuItem[];
  pagination: Pagination;
}>;

type VendorMenuItem = ApiResponse<{
  message: string;
  data: MenuItem;
}>;

type VendorStatsRes = ApiResponse<VendorManagementDashboardData>;

type ApproveorRejectVendor = ApiResponse<{
  status: string;
  message: string;
  data: VendorListVendor;
}>;

export const vendor = {
  async getDashboard() {
    const res = await apiCall<ApiResponse<DashboardData>>(
      API_ROUTES.stats.dashboard,
      {
        method: "GET",
      },
    );
    return res;
  },

  async getAllVendorsStats() {
    const res = await apiCall<AllVendorStatsRes>(
      API_ROUTES.vendor.allVendorStats,
      {
        method: "GET",
      },
    );
    return res;
  },

  async getVendorDashboardData(
    vendorId: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);

    const res = await apiCall<VendorStatsRes>(
      `${API_ROUTES.vendor.vendorDashboardData(vendorId)}?${params.toString()}`,
      {
        method: "GET",
      },
    );
    return res;
  },

  async getActiveVendors(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);

    const res = await apiCall<VendorListRes>(
      `${API_ROUTES.vendor.getActiveVendors}?${params.toString()}`,
      {
        method: "GET",
      },
    );
    return res;
  },

  async getPendingVendors(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);
    const res = await apiCall<VendorListRes>(
      `${API_ROUTES.vendor.getPendingVendors}?${params.toString()}`,
    );
    return res;
  },

  async getDeclinedVendors(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);
    const res = await apiCall<VendorListRes>(
      `${API_ROUTES.vendor.getDeclinedVendors}?${params.toString()}`,
    );
    return res;
  },

  async getVendor(vendorId: string) {
    const res = await apiCall<GetVendorRes>(
      API_ROUTES.vendor.getVendor(vendorId),
      {
        method: "GET",
      },
    );
    return res;
  },

  async registerVendor(data: CreateVendorData) {
    const res = await apiCall<ApproveorRejectVendor>(
      API_ROUTES.vendor.registerVendor,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );

    return res;
  },

  async approveVendor(vendorId: string) {
    const res = await apiCall<ApproveorRejectVendor>(
      API_ROUTES.vendor.approveRequest(vendorId),
      {
        method: "POST",
      },
    );

    return res;
  },

  async rejectVendor(vendorId: string) {
    const res = await apiCall<ApproveorRejectVendor>(
      API_ROUTES.vendor.rejectRequest(vendorId),
      {
        method: "POST",
      },
    );

    return res;
  },

  async toggleStatus(vendorId: string) {
    const res = await apiCall<ApproveorRejectVendor>(
      API_ROUTES.vendor.toggleStatus(vendorId),
      {
        method: "PATCH",
      },
    );

    return res;
  },

  async getVendorMenu(
    vendorId: string,
    page: number,
    limit: number,
    search?: string,
  ) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) params.append("search", search);

    const res = apiCall<VendorMenu>(
      `${API_ROUTES.vendor.getVendorMenu(vendorId)}?${params.toString()}`,
      {
        method: "GET",
      },
    );
    return res;
  },

  async createVendorMenu({
    vendorId,
    data,
  }: {
    vendorId: string;
    data: CreateMenuData;
  }) {
    const res = apiCall<CreateMenuRes>(
      API_ROUTES.vendor.CreateVendorMenu(vendorId),
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
    return res;
  },

  async editVendorMenu({
    vendorId,
    menuId,
    data,
  }: {
    vendorId: string;
    menuId: string;
    data: CreateMenuData;
  }) {
    const res = apiCall<CreateMenuRes>(
      API_ROUTES.vendor.editVendorMenu(vendorId, menuId),
      {
        method: "PATCH",
        body: JSON.stringify(data),
      },
    );
    return res;
  },

  async getVendorMenuItem(vendorId: string, menuId: string) {
    const res = apiCall<VendorMenuItem>(
      API_ROUTES.vendor.getVendorMenuItem(vendorId, menuId),
      {
        method: "GET",
      },
    );
    return res;
  },

  async deleteMenuItem({
    vendorId,
    menuId,
  }: {
    vendorId: string;
    menuId: string;
  }) {
    const res = apiCall<VendorMenuItem>(
      API_ROUTES.vendor.deleteVendorMenuItem(vendorId, menuId),
      {
        method: "DELETE",
      },
    );
    return res;
  },
};
