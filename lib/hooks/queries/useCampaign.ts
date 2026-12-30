import { campaign, NotificationStatus } from "@/lib/services/campaign.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useCampaignVendors = (zoneIds: string[]) => {
  return useQuery({
    queryKey: ["campaign-vendors", zoneIds],
    queryFn: () => campaign.getVendorsInZone(zoneIds),
    select: (res) => res.data,
    enabled: zoneIds.length > 0,
  });
};

export const useAllPushNotifs = ({
  page = 1,
  limit = 10,
  status,
  search,
}: {
  page?: number;
  limit?: number;
  status?: NotificationStatus;
  search?: string;
}) => {
  return useQuery({
    queryKey: ["all-push-campaigns", page, limit, status, search],
    queryFn: () =>
      campaign.getAllNotifications({ page, limit, status, search }),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};

export const useCampaignStats = () => {
  return useQuery({
    queryKey: ["campaign-stats"],
    queryFn: campaign.getCampaignStats,
    select: (res) => res.data,
  });
};
