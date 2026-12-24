import { campaign } from "@/lib/services/campaign.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useCampaignVendors = (zoneIds: string[]) => {
  return useQuery({
    queryKey: ["campaign-vendors", zoneIds],
    queryFn: () => campaign.getVendorsInZone(zoneIds),
    select: (res) => res.data,
    enabled: zoneIds.length > 0,
  });
};

export const useAllPushNotifs = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: ["all-push-campaigns", page, limit],
    queryFn: () => campaign.getAllNotifications(page, limit),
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
