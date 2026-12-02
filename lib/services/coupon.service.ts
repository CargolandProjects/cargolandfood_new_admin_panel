import { CreateCouponData } from "@/app/(dashboard)/promotion-management/create-coupon/page";
import { apiCall } from "../api/client";
import { API_ROUTES } from "../api/endpoints";
import { ApiResponse } from "./vendor.service";

type CouponData = Omit<CreateCouponData, "discountPercent"> & {
  discountPercent: number;
};

export interface Coupon {
  id: string;
  couponCode: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  socialMedia: string;
  coupon: string;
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

export const coupon = {
  async createCoupon(data: CouponData) {
    const res = await apiCall(API_ROUTES.coupon.createCoupon, {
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
};
