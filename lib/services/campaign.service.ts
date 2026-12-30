import { CreatePushNtfnData } from "@/components/push notifications/PushNotifications";
import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

export type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type NotificationStatus = "SCHEDULED" | "PROCESSING" | "SENT" | "FAILED";

interface CampaignVendors {
  id: string;
  profileImg: string;
  businessName: string;
  isOnline: boolean;
  businessCategory: string;
  cuisineType: string;
  createdAt: string;
  totalReviews: number;
  averageRating: number;
}

export type CampaignTypeEnum = "GeneralCampaign" | "VendorMenuPromotion";
export type CampaignStatus = "SCHEDULED" | "SENT" | "FAILED"; // Adjust based on your backend

export interface PushNotification {
  id: string;
  campaignTpe: CampaignTypeEnum;
  zoneId: string[];
  vendorId: string[];
  vendorName: string[];
  menuId: string;
  campaignName: string;
  zoneName: string[];
  notificationTitle: string;
  notificationMessage: string;
  notificationImg: string;
  publishNow: boolean;
  isSchedule: boolean;
  scheduleAt: string | null;
  status: CampaignStatus; // Example shows "SCHEDULED"
  sentAt: string | null;
  recipientCount: number;
  successCount: number;
  failureCount: number;
  createdAt: string;
  updatedAt: string;
}

interface CampaignStats {
  totalCampaigns: number;
  totalPublished: number;
  totalScheduled: number;
  totalGeneralCampaigns: number;
  totalVendorMenuPromotions: number;
}

type AllPushNotifsRes = ApiResponse<{
  message: string;
  data: PushNotification[];
  pagination: Pagination;
}>;

type CampaignVendorsRes = ApiResponse<{
  vendors: CampaignVendors[];
  totalVendors: number;
}>;

export const campaign = {
  async getVendorsInZone(zoneIds: string[]) {
    const res = await apiCall<CampaignVendorsRes>(
      `${API_ROUTES.campaigns.getVendors}?zoneIds=${zoneIds}`,
    );
    return res;
  },

  async getAllNotifications({
    page,
    limit,
    status,
    search,
  }: {
    page: number;
    limit: number;
    status?: NotificationStatus;
    search?: string;
  }) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (status) params.append("status", status);
    if (search) params.append("search", search);

    const res = await apiCall<AllPushNotifsRes>(
      `${API_ROUTES.campaigns.allNotifications}?${params.toString()}`,
    );
    return res;
  },

  async createPushNotif(data: CreatePushNtfnData) {
    const res = await apiCall(API_ROUTES.campaigns.createpushhNotif, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res;
  },

  async getCampaignStats() {
    const res = await apiCall<ApiResponse<CampaignStats>>(
      API_ROUTES.campaigns.campaignStats,
    );
    return res;
  },
};
