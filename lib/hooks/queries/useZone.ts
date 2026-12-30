import {
  zone,
  ZonePriority,
  ZoneStatus,
  ZoneType,
} from "@/lib/services/zone.service";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

export interface ZoneFilters {
  search?: string;
  status?: ZoneStatus;
  zoneType?: ZoneType;
  priority?: ZonePriority;
}

export const useZonesStats = () => {
  return useQuery({
    queryKey: ["zones-stats"],
    queryFn: zone.getZoneStats,
    select: (res) => res.data.data,
  });
};

export const useAllZones = ({
  page,
  limit,
  search,
  status,
  zoneType,
  priority,
}: {
  page: number;
  limit: number;
  search?: string;
  status?: ZoneStatus;
  zoneType?: ZoneType;
  priority?: ZonePriority;
}) => {
  return useQuery({
    queryKey: ["allZones", page, limit, search, status, zoneType, priority],
    queryFn: () =>
      zone.getAllZones({ page, limit, search, status, zoneType, priority }),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};

export const useInfiniteZones = (limit: number = 10, filters?: ZoneFilters) => {
  const { search, status, zoneType, priority } = filters ?? {};

  return useInfiniteQuery({
    // Include filters in the key so changing them refetches from page 1
    queryKey: [
      "allZones",
      "infinite",
      limit,
      search,
      status,
      zoneType,
      priority,
    ],
    queryFn: ({ pageParam = 1 }) =>
      zone.getAllZones({
        page: pageParam,
        limit,
        search,
        status,
        zoneType,
        priority,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const meta = lastPage.data.meta;
      return meta && meta.currentPage < meta.totalPages
        ? meta.currentPage + 1
        : undefined;
    },
    select: (data) => {
      // Flatten all fetched pages into one single array of zones
      const allZones = data.pages.flatMap((page) => page.data.data);
      const lastPage = data.pages[data.pages.length - 1];

      return {
        data: allZones,
        meta: lastPage?.data.meta,
      };
    },
  });
};
