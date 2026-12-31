"use client";

import { OrderValueChart } from "@/components/transaction management/analytics/AnalyticsCharts";
import { useAnalyticsData } from "@/lib/hooks/queries/useTransactions";

export default function DashboardOrderValue() {
  const now = new Date();

  const { data, isLoading, isError } = useAnalyticsData({
    page: 1,
    limit: 10,
    month: String(now.getMonth() + 1),
    year: String(now.getFullYear()),
  });

  const orderChartData = data?.orderValueChart ?? [];

  return (
    <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-5 min-w-0">
      <div className="flex items-center justify-between border-b pb-3 mb-4">
        <h3 className="text-base font-semibold text-gray-900">Order value</h3>
      </div>

      {isError ? (
        <div className="h-[260px] flex items-center justify-center text-sm text-red-500">
          Failed to load order values.
        </div>
      ) : isLoading ? (
        <div className="h-[260px] flex items-center justify-center text-sm text-gray-400">
          Loading...
        </div>
      ) : (
        <OrderValueChart data={orderChartData} />
      )}
    </div>
  );
}