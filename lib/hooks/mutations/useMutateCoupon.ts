import { coupon } from "@/lib/services/coupon.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateCoupon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: coupon.createCoupon,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
    onError: (res) => toast.error(res.message),
  });
};
