import { order } from "@/lib/services/order.service";
import { useQuery } from "@tanstack/react-query";

export const useOrdersStats = () => {
  return useQuery({
    queryKey: ["order-stats"],
    queryFn: order.getOrdersStats,
    select: (res) => res.data.data,
  });
};
