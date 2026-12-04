import { CreatePushNtfnData } from "@/components/push notifications/PushNotifications";
import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

interface CampaignVendors {
  id: string;
  profileImg: string;
  businessName: string;
  createdAt: string;
}

type CampaignVendorsRes = ApiResponse<{ vendors: CampaignVendors[] }>;

export const campaign = {
  async getVendors(zoneId: string) {
    const res = await apiCall<CampaignVendorsRes>(
      API_ROUTES.campaigns.getVendors(zoneId),
    );
    return res;
  },
  async getAllNotifications() {
    const res = await apiCall<CampaignVendorsRes>(
      API_ROUTES.campaigns.allNotifications,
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
};
