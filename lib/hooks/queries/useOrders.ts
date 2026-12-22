import { order } from "@/lib/services/order.service";
import { OrderStatus } from "@/lib/services/order.service";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

export const useOrdersStats = () => {
  return useQuery({
    queryKey: ["order-stats"],
    queryFn: order.getOrdersStats,
    select: (res) => res.data.data,
  });
};

export const useAllOrders = ({
  page,
  limit,
  search,
  status,
}: {
  page: number;
  limit: number;
  search?: string;
  status?: OrderStatus;
}) => {
  return useQuery({
    // ✅ include all dependencies in the queryKey
    queryKey: ["all-orders", page, limit, search, status],
    queryFn: () => order.getAllOrders({ page, limit, search, status }),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
  });
};
