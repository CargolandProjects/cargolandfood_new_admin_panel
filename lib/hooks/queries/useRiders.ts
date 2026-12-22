import { rider, RiderStatus } from "@/lib/services/rider.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

// export const useRiderStats = () => {
//   return useQuery({
//     queryKey: ["order-stats"],
//     queryFn: rider.getRiderStats,
//     select: (res) => res.data.data,
//   });
// };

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
