import { coupon } from "@/lib/services/coupon.service"
import { useQuery } from "@tanstack/react-query"

export const useCoupons = (page: number = 1, limit: number = 10) => {
    return useQuery({
        queryKey: ["coupons", page, limit],
        queryFn: () => coupon.getAllCoupons(page, limit),
        select: (res) => res.data
    })
}