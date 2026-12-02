import { coupon } from "@/lib/services/coupon.service";
import { useMutation } from "@tanstack/react-query";

export const useCreateCoupon = () => {
  return useMutation({
    mutationFn: coupon.createCoupon,
  });
};
