import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse, PaginationMeta } from "./vendor.service";

export type RegistrationStatus = "PENDING" | "ACTIVE" | "APPROVE";
export type RegistrationCategory = "CUSTOMERS" | "VENDORS" | "RIDERS";
export type UserCategory = "CUSTOMER" | "VENDOR" | "RIDER";
export type UserRole = "Customer" | "Restaurant owner" | "Rider";
export type UserStatus = "Active" | "Pending" | "Rejected";
export type UserAcquisitionCategory = RegistrationCategory | "ALL";

// 1. Summary & Trends
export interface RegistrationTrends {
  allNewUsers: number;
  newCustomers: number;
  vendorsRegistered: number;
  ridersRegistered: number;
}

export interface RegistrationSummary {
  allNewUsers: number;
  newCustomers: number;
  vendorsRegistered: number;
  ridersRegistered: number;
  allRegistered: number;
  totalCustomers: number;
  totalVendors: number;
  totalRiders: number;
  trends: RegistrationTrends;
  vendorsOnboarded: number;
  vendorsPending: number;
  ridersOnboarded: number;
  ridersPending: number;
}

// 2. Charts
export interface AcquisitionTrendItem {
  date: string; // YYYY-MM-DD
  registered: number;
  onboarded: number;
  customers: number;
  vendors: number;
  riders: number;
}

export interface CategoryBreakdownItem {
  category: RegistrationCategory;
  count: number;
  percentage: number;
}

// 3. Table Records
export interface RegistrationRecord {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  image: string | null;
  category: RegistrationCategory;
  zone: string | null; // Update to a Zone object if the API returns populated zones later
  status: RegistrationStatus;
  registeredAt: string; // ISO date string
}

// 5. Main Data Payload
export interface RegistrationsAnalyticsData {
  summary: RegistrationSummary;
  acquisitionTrend: AcquisitionTrendItem[];
  categoryBreakdown: CategoryBreakdownItem[];
  records: RegistrationRecord[];
  pagination: PaginationMeta;
}

//  User Acquisition Ads Data
interface UserAcquisitionAdsSummary {
  visitorsFromAds: number;
  uniqueVisitors: number;
  firstTimeVisitors: number;
  visitsPerVisitor: number;
}

export interface Visitor {
  id: string;
  visitorId: string;
  ipAddress: string;
  visitCount: number;
  userAgent: string;
  firstSeen: string;
  lastSeen: string;
}

export interface UserAcquisitionAdsTrend {
  date: string;
  visitsAssociatedWithNewVisitors: number;
  uniqueVisitors: number;
}

interface UserAcquisitionAdsData {
  summary: UserAcquisitionAdsSummary;
  acquisitionTrend: UserAcquisitionAdsTrend[];
  visitors: Visitor[];
  pagination: PaginationMeta;
}

export interface User {
  id: string;
  type: UserCategory;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: UserRole;
  status: UserStatus;
  joinedAt: string;
  orders: number;
}

// 6. Full Response Wrapper (matches your nested API structure)
export type UserAcquisitionRes = ApiResponse<{
  status: string;
  message: string;
  data: RegistrationsAnalyticsData;
}>;

export type UserAcquisitionAdsRes = ApiResponse<{
  status: string;
  message: string;
  data: UserAcquisitionAdsData;
}>;

export type AllUsersRes = ApiResponse<{
  status: string;
  message: string;
  data: {
    users: User[];
    pagination: PaginationMeta;
  };
}>;

export const users = {
  async getUserAcquisitionData({
    page,
    limit,
    day,
    month,
    year,
    date,
    category,
    search,
  }: {
    page: number;
    limit: number;
    day?: string;
    month?: string;
    year?: string;
    date?: string;
    category?: UserAcquisitionCategory;
    search?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (day) params.append("day", day);
    if (month) params.append("month", month);
    if (year) params.append("year", year);
    if (date) params.append("date", date);
    if (category) params.append("category", category);
    if (search) params.append("search", search);

    const res = await apiCall<UserAcquisitionRes>(
      `${API_ROUTES.users.userAcquisition}?${params.toString()}`,
    );

    return res;
  },

  async getUserAcquisitionAdsData({
    page,
    limit,
    day,
    month,
    year,
    date,
    search,
  }: {
    page: number;
    limit: number;
    day?: string;
    month?: string;
    year?: string;
    date?: string;
    search?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (day) params.append("day", day);
    if (month) params.append("month", month);
    if (year) params.append("year", year);
    if (date) params.append("date", date);
    if (search) params.append("search", search);

    const res = await apiCall<UserAcquisitionAdsRes>(
      `${API_ROUTES.users.userAcquisitionAds}?${params.toString()}`,
    );

    return res;
  },

  async getAllUsers({
    page,
    limit,
    category,
    search,
  }: {
    page: number;
    limit: number;
    category?: UserAcquisitionCategory;
    search?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (category) params.append("category", category);
    if (search) params.append("search", search);

    const res = await apiCall<AllUsersRes>(
      `${API_ROUTES.users.allUsers}?${params.toString()}`,
    );

    return res;
  },
};
