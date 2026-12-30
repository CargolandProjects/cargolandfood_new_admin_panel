import { vendor } from "@/lib/services/vendor.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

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

export const useVendorDashboardData = (
  vendorId: string,
  page: number = 1,
  limit: number = 10,
  search?: string,
) => {
  return useQuery({
    queryKey: ["vendor-dashboard-data", { vendorId, page, limit, search }],
    queryFn: () => vendor.getVendorDashboardData(vendorId, page, limit, search),
    select: (res) => res.data.data,
    placeholderData: keepPreviousData,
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
    placeholderData: keepPreviousData,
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
    select: (res) => res.data,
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
    select: (res) => res.data,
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

export const useVendorMenu = (
  vendorId: string,
  page: number = 1,
  limit: number = 10,
  search?: string,
) => {
  return useQuery({
    queryKey: ["vendor-menu", { vendorId, page, limit, search }],
    queryFn: () => vendor.getVendorMenu(vendorId, page, limit, search),
    select: (res) => res.data,
    enabled: Boolean(vendorId),
    placeholderData: keepPreviousData,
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