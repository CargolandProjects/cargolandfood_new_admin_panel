import { vendor } from "@/lib/services/vendor.service";
import { useQuery } from "@tanstack/react-query";

export const useDashboard = () => {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: vendor.getDashboard,
    select: (res) => res.data,
  });
};

export const useAllVendorsStats = () => {
  return useQuery({
    queryKey: ["all-vendors-stats"],
    queryFn: vendor.getAllVendorsStats,
    select: (res) => res.data.data,
  });
};

export const useVendorDashboardData = (vendorId: string) => {
  return useQuery({
    queryKey: ["vendor-dashboard-data", vendorId],
    queryFn: () => vendor.getVendorDashboardData(vendorId),
    select: (res) => res.data.data,
  });
};

export const useActiveVendors = (
  page: number = 1,
  limit: number = 10,
  search?: string,
) => {
  return useQuery({
    queryKey: ["active-vendors-list", { page, limit, search }],
    queryFn: () => vendor.getActiveVendors(page, limit, search),
    select: (res) => res.data,
    placeholderData: (prev) => prev,
  });
};

export const usePendingVendors = (
  page: number = 1,
  limit: number = 10,
  search?: string,
) => {
  return useQuery({
    queryKey: ["pending-vendors-list", { page, limit, search }],
    queryFn: () => vendor.getPendingVendors(page, limit, search),
    select: (res) => res.data.data,
    placeholderData: (prev) => prev,
  });
};

export const useDeclinedVendors = (
  page: number = 1,
  limit: number = 10,
  search?: string,
) => {
  return useQuery({
    queryKey: ["declined-vendors-list", { page, limit, search }],
    queryFn: () => vendor.getDeclinedVendors(page, limit, search),
    select: (res) => res.data.data,
    placeholderData: (prev) => prev,
  });
};

export const useVendor = (id: string) => {
  return useQuery({
    queryKey: ["vendor", id],
    queryFn: () => vendor.getVendor(id),
    select: (res) => res.data,
    enabled: Boolean(id),
  });
};

export const useVendorMenu = (id: string) => {
  return useQuery({
    queryKey: ["vendor-menu", id],
    queryFn: () => vendor.getVendorMenu(id),
    select: (res) => res.data,
    enabled: !!id,
  });
};

export const useVendorMenuItem = (vendorId: string, menuId: string) => {
  return useQuery({
    queryKey: ["vendor-menu-item", vendorId, menuId],
    queryFn: () => vendor.getVendorMenuItem(vendorId, menuId),
    select: (res) => res.data.data,
    enabled: Boolean(vendorId && menuId),
  });
};
