import { transaction } from "@/lib/services/transaction.service";
import { useQuery } from "@tanstack/react-query";

export const useTransactionStats = () => {
  return useQuery({
    queryKey: ["transaction-stats"],
    queryFn: transaction.getTransactionStats,
    select: (res) => res.data,
  });
};
