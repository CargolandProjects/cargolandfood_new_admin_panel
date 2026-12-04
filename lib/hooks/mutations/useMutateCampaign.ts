import { campaign } from "@/lib/services/campaign.service";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateCampaign = () => {
  return useMutation({
    mutationFn: campaign.createPushNotif,
    onSuccess: () => toast.success("Campaign created successfully"),
  });
};
