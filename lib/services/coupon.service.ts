import { CreateCouponData } from "@/app/(dashboard)/promotion-management/create-coupon/page";
import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";

type CouponData = Omit<CreateCouponData, "discountPercent"> & {
  discountPercent: number;
};

export const coupon = {
  async createCoupon(data: CouponData) {
    const res = await apiCall(API_ROUTES.coupon.createCoupon, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res;
  },
};
