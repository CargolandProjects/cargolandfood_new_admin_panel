import {
  transaction,
  TransactionFilter,
} from "@/lib/services/transaction.service";
import { useQuery } from "@tanstack/react-query";

export const useTransactionStats = () => {
  return useQuery({
    queryKey: ["transaction-stats"],
    queryFn: transaction.getTransactionStats,
    select: (res) => res.data,
  });
};

export const useAllTransactions = (
  type: TransactionFilter,
  page: number = 1,
  limit: number = 10,
) => {
  return useQuery({
    queryKey: ["all-transactions", page, limit, type],
    queryFn: () => transaction.getAllTransactions(page, limit, type),
    select: (res) => res.data,
  });
};

export const useVendorPromoStats = () => {
  return useQuery({
    queryKey: ["vendor-promo-stats"],
    queryFn: transaction.getVendorPromoStats,
    select: (res) => res.data,
  });
};

export const useVendorData = (
  page: number = 1,
  limit: number = 10,
  search: string,
) => {
  return useQuery({
    queryKey: ["vendor-promo-data", page, limit, search],
    queryFn: () => transaction.getVendorPromoData(page, limit, search),
    select: (res) => res.data,
  });
};

export const useAnalyticsData = ({
  page,
  limit,
  date,
  year,
  month,
  day,
}: {
  page: number;
  limit: number;
  day?: string;
  month?: string;
  year?: string;
  date?: string;
}) => {
  return useQuery({
    queryKey: [
      "transaction-analytics-data",
      page,
      limit,
      day,
      month,
      year,
      date,
    ],
    queryFn: () =>
      transaction.getAnalyticsData({ page, limit, day, month, year, date }),
    select: (res) => res.data.data,
  });
};
