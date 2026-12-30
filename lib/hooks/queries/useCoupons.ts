import { coupon } from "@/lib/services/coupon.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useCoupons = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: ["coupons", page, limit],
    queryFn: () => coupon.getAllCoupons(page, limit),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};

export const useCouponById = (couponId: string) => {
  return useQuery({
    queryKey: ["couponById", couponId],
    queryFn: () => coupon.getCouponById(couponId),
    select: (res) => res.data,
    enabled: Boolean(couponId),
  });
};
