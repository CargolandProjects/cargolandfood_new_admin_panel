import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

export interface DashboardStats {
  totalVendors: {
    count: number;
    label: string;
    change: number;
    trend: string;
  };

  totalRiders: {
    count: number;
    label: string;
    change: number;
    trend: string;
  };

  pendingApprovals: {
    count: number;
    label: string;
    breakdown: string;
    change?: number;
  };

  totalIncome: {
    amount: number;
    currency: string;
    label: string;
    change: number;
    repayment?: number;
    repaymentLabel?: string;
    trend?: string;
  };
}

export interface DashboardSchedule {
  totalCount: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  upcoming: any[];
}

export interface DashboardCampaigns {
  activeBanners: number;
  draftBanners: number;
  activePromotions: number;
  draftPromotions: number;
}

export interface DashboardData {
  stats: DashboardStats;
  schedule: DashboardSchedule;
  campaigns: DashboardCampaigns;
}

type DashboardStatsRes = ApiResponse<DashboardData>;

export const dashboard = {
  async getDashboard() {
    const res = await apiCall<DashboardStatsRes>(API_ROUTES.stats.dashboard, {
      method: "GET",
    });
    return res;
  },
};
