import { promo } from "@/lib/services/promo.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const usePromoStats = () => {
  return useQuery({
    queryKey: ["promo-stats"],
    queryFn: promo.getPromoStats,
    select: (res) => res.data,
  });
};

export const useVendorPromotions = (vendorId: string) => {
  return useQuery({
    queryKey: ["vendor-promos", vendorId],
    queryFn: () => promo.getVendorPromotions(vendorId),
    enabled: !!vendorId,
    select: (res) => ({
      ...res,
      data: [...res.data].sort((a, b) => {
        // ACTIVE first
        if (a.status !== b.status) {
          return a.status === "ACTIVE" ? -1 : 1;
        }
        // then most recently updated
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      }),
    }),
    placeholderData: keepPreviousData,
  });
};

export const useActvePromoVendors = () => {
  return useQuery({
    queryKey: ["active-promo-vendors"],
    queryFn: promo.getActivePromoVendors,
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};

export const usePromoById = (vendorId: string, promoId: string) => {
  return useQuery({
    queryKey: ["vendor-promo", vendorId, promoId],
    queryFn: () => promo.getPromoById(vendorId, promoId),
    select: (res) => res.data,
    enabled: !!(vendorId && promoId),
  });
};
