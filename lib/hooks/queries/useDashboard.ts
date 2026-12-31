import { dashboard } from "@/lib/services/dashboard.service";
import { useQuery } from "@tanstack/react-query";

export const useDashboard = () => {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboard.getDashboard,
    select: (res) => res.data,
  });
};
