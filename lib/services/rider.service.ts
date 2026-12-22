import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse, PaginationMeta } from "./vendor.service";

export type RiderStatus = "PENDING" | "ACTIVE" | "REJECTED" | "SUSPENDED" | "ON_LEAVE";
type RiderGender = "Male" | "Female";
type IdentificationType = "NIN" | "BVN" | "PASSPORT";
type RiderType = "REGULAR" | "EXPRESS";
export type AdminApprovalStatus = "APPROVE" | "PENDING" | "REJECT";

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

type AllRiderRes = ApiResponse<{
  status: string;
  message: string;
  data: Rider[];
//   pagination: PaginationMeta
}>;

export const rider = {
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
};
