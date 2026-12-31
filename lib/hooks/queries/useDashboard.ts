import { dashboard } from "@/lib/services/dashboard.service";
import { useQuery } from "@tanstack/react-query";

export const useDashboard = () => {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: dashboard.getDashboard,
    select: (res) => res.data,
  });
};
