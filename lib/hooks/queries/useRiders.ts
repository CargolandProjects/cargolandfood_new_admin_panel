import { rider, RiderStatus } from "@/lib/services/rider.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useRiderStats = () => {
  return useQuery({
    queryKey: ["rider-stats"],
    queryFn: rider.riderStats,
    select: (res) => res.data.data,
  });
};

export const useRiderDetailsDashboard = (riderId: string) => {
  return useQuery({
    queryKey: ["rider-details-dashboard", riderId],
    queryFn: () => rider.riderDetailsDashboard(riderId),
    enabled: Boolean(riderId),
    select: (res) => res.data.data,
  });
};

export const useRiderById = (riderId: string) => {
  return useQuery({
    queryKey: ["riderById", riderId],
    queryFn: () => rider.riderById(riderId),
    enabled: Boolean(riderId),
    select: (res) => res.data.data,
  });
};

export const useAllRiders = ({
  page,
  limit,
  search,
  status,
}: {
  page: number;
  limit: number;
  search?: string;
  status?: RiderStatus;
}) => {
  return useQuery({
    queryKey: ["all-riders", page, limit, search, status],
    queryFn: () => rider.allRiders({ page, limit, search, status }),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};

export const useAllPendingRiders = ({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string;
}) => {
  return useQuery({
    queryKey: ["all-pending-riders", page, limit, search],
    queryFn: () => rider.allPendingRiders({ page, limit, search }),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};

export const useAllApprovedRiders = ({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string;
}) => {
  return useQuery({
    queryKey: ["all-approved-riders", page, limit, search],
    queryFn: () => rider.allApprovedRiders({ page, limit, search }),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};

export const useAllDeclinedRiders = ({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string;
}) => {
  return useQuery({
    queryKey: ["all-declined-riders", page, limit, search],
    queryFn: () => rider.allDeclinedRiders({ page, limit, search }),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};
