import { zone } from "@/lib/services/zone.service";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

export const useAllZones = (page: number = 1, limit: number = 2) => {
  return useQuery({
    queryKey: ["allZones", page, limit],
    queryFn: () => zone.getAllZones(page, limit),
    select: (res) => res.data,
  });
};

// NEW: Infinite Query hook
export const useInfiniteZones = (limit: number = 10) => {
  return useInfiniteQuery({
    queryKey: ["allZones", "infinite", limit],
    queryFn: ({ pageParam = 1 }) => zone.getAllZones(pageParam, limit),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const meta = lastPage.data.meta;
      // If there is a next page, return the next page number, otherwise undefined
      return meta && meta.currentPage < meta.totalPages
        ? meta.currentPage + 1
        : undefined;
    },
    select: (data) => {
      // Flatten all fetched pages into one single array of zones
      const allZones = data.pages.flatMap((page: any) => page.data.data);
      const lastPage = data.pages[data.pages.length - 1];

      return {
        data: allZones,
        meta: lastPage?.data.meta, // Keep meta accessible if you need it
      };
    },
  });
};
