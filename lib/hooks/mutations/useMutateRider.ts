import { rider } from "@/lib/services/rider.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useRegisterRider = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rider.registerRider,
    onSuccess: (res) => {
      toast.success(res.message || "Rider registered successfully");
      queryClient.invalidateQueries({ queryKey: ["all-pending-riders"] });
      queryClient.invalidateQueries({ queryKey: ["all-riders"] });
    },
    onError: (res) => {
      toast.error(res.message || "Rider registration failed");
    },
  });
};
