import { UserAcquisitionCategory, users } from "@/lib/services/users.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useUserAcquisitionData = ({
  page,
  limit,
  day,
  month,
  year,
  date,
  category,
  search,
}: {
  page: number;
  limit: number;
  day?: string;
  month?: string;
  year?: string;
  date?: string;
  category?: UserAcquisitionCategory;
  search?: string;
}) => {
  return useQuery({
    queryKey: [
      "user-acquisition-data",
      page,
      limit,
      day,
      month,
      year,
      date,
      category,
      search,
    ],
    queryFn: () =>
      users.getUserAcquisitionData({
        page,
        limit,
        day,
        month,
        year,
        date,
        category,
        search,
      }),
    select: (res) => res.data.data,
    placeholderData: (previousData, previousQuery) => {
      const prevKey = previousQuery?.queryKey;
      if (!prevKey) return undefined;

      // key: ["user-acquisition-data", page, limit, day, month, year, date, category, search]
      const [, , prevLimit, prevDay, prevMonth, prevYear, prevDate, prevCategory] =
        prevKey as readonly unknown[];

      // Keep previous data for page changes and search changes.
      // Only drop it when the date scope or category changes.
      const sameScope =
        prevLimit === limit &&
        prevDay === day &&
        prevMonth === month &&
        prevYear === year &&
        prevDate === date &&
        prevCategory === category;

      return sameScope ? previousData : undefined;
    },
  });
};

export const useUserAcquisitionAds = ({
  page,
  limit,
  day,
  month,
  year,
  date,
  search,
}: {
  page: number;
  limit: number;
  day?: string;
  month?: string;
  year?: string;
  date?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: [
      "user-acquisition-ads-data",
      page,
      limit,
      day,
      month,
      year,
      date,
      search,
    ],
    queryFn: () =>
      users.getUserAcquisitionAdsData({
        page,
        limit,
        day,
        month,
        year,
        date,
        search,
      }),
    select: (res) => res.data.data,
    placeholderData: keepPreviousData,
  });
};

export const useAllUsers = ({
  page,
  limit,
  category,
  search,
}: {
  page: number;
  limit: number;
  category?: UserAcquisitionCategory;
  search?: string;
}) => {
  return useQuery({
    queryKey: ["all-user", page, limit, category, search],
    queryFn: () =>
      users.getAllUsers({
        page,
        limit,
        category,
        search,
      }),
    select: (res) => res.data.data,
    placeholderData: keepPreviousData,
  });
};
