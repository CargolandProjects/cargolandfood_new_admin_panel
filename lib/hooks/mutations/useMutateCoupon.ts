import { coupon } from "@/lib/services/coupon.service";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateCoupon = () => {
  return useMutation({
    mutationFn: coupon.createCoupon,
    onSuccess: (res) => toast.success(res.message),
    onError: (res) => toast.error(res.message),
  });
};
