import { campaign } from "@/lib/services/campaign.service";
import { useQuery } from "@tanstack/react-query";

export const useCampaignVendors = (zoneId: string) => {
  return useQuery({
    queryKey: ["campaign-vendors", zoneId],
    queryFn: () => campaign.getVendors(zoneId),
    select: (res) => res.data,
    enabled: Boolean(zoneId),
  });
};

export const useNotifications = () => {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => campaign.getAllNotifications,
    // select: (res) => res.data,
  });
};
