import { CreateCouponData } from "@/app/(dashboard)/promotion-management/create-coupon/page";
import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

type CouponData = Omit<CreateCouponData, "discountPercent"> & {
  discountPercent: number;
};

type CouponType = "Discount";
type SocialMediaType =
  | "Facebook"
  | "Instagram"
  | "Google"
  | "TikTok"
  | "YouTube";

export interface Coupon {
  id: string;
  couponCode: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  socialMedia: SocialMediaType;
  coupon: CouponType;
  discountPercent: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

type CouponResponse = ApiResponse<
  {
    status: string;
    message: string;
    data: Coupon[];
  } & { pagination: Pagination }
>;

type CouponByIdRes = ApiResponse<Coupon>;
type CreateCouponRes = ApiResponse<Coupon>;

export const coupon = {
  async createCoupon(data: CouponData) {
    const res = await apiCall<CreateCouponRes>(API_ROUTES.coupon.createCoupon, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res;
  },

  async getAllCoupons(page: number, limit: number) {
    const params = `page=${page}&limit=${limit}`;

    const res = await apiCall<CouponResponse>(
      `${API_ROUTES.coupon.getAllCoupons}?${params}`,
    );
    return res;
  },
  async getCouponById(couponId: string) {
    const res = await apiCall<CouponByIdRes>(
      API_ROUTES.coupon.getCouponById(couponId),
    );
    return res;
  },
};
