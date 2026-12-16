import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse, PaginationMeta } from "./vendor.service";

// 1. Literal unions for category and status
export type RegistrationCategory = "CUSTOMERS" | "RIDERS" | "VENDORS";

export type RegistrationStatus = "PENDING" | "APPROVE" | "REJECT";

export type UserAcquisitionCategory = RegistrationCategory | "ALL";

// 2. Summary counts
export interface RegistrationsSummary {
  allNewUsers: number;
  newCustomers: number;
  vendorsRegistered: number;
  ridersRegistered: number;
}

// 3. Single registration record
export interface RegistrationRecord {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  image: string | null;
  category: RegistrationCategory;
  zone: string | null; // Change to DeliveryZone | null if backend returns an object
  status: RegistrationStatus;
  registeredAt: string; // ISO Date string
}

// 4. Inner payload (with summary, records, pagination)
export interface RegistrationsData {
  summary: RegistrationsSummary;
  records: RegistrationRecord[];
  pagination: PaginationMeta; // Reuses your existing PaginationMeta: { total, page, limit, totalPages }
}

// 5. Full API response type
export type RegistrationsResponse = ApiResponse<{
  status: string;
  message: string;
  data: RegistrationsData;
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

    const res = await apiCall<RegistrationsResponse>(
      `${API_ROUTES.users.userAcquisition}?${params.toString()}`,
    );

    return res;
  },
};
