"use client";

import {
  OrderValueChart,
  IncentiveSpendChart,
} from "@/components/transaction management/analytics/AnalyticsCharts";
import StatCard from "@/components/dashboard/StatCard";
import Pagination from "@/components/vendor/Pagination";
import { useAnalyticsData } from "@/lib/hooks/queries/useTransactions";
import { TrendType } from "@/lib/services/transaction.service";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AnalyticsPeriod } from "@/app/(dashboard)/transaction-management/page";
import VendorPerformanceTable from "./VendorPerformanceTable";

export type VendorAction = "view" | "createMenu" | "delete";

const TREND_COLORS: Record<TrendType, string> = {
  UP: "text-[#328420]",
  DOWN: "text-[#DF1C41]",
  UNCHANGED: "text-gray-500",
};

interface Props {
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
}

export default function TransactionAnalytics({
  period,
  onPeriodChange,
}: Props) {
  const now = new Date();
  const [currentPage, setCurrentPage] = useState(1);
  const tableRef = useRef<HTMLDivElement>(null); // declared before effects

  const isCurrentMonth =
    period.year === now.getFullYear() && period.month === now.getMonth() + 1;

  // Reset pagination whenever the date scope changes
  useEffect(() => {
    setCurrentPage(1);
  }, [period.year, period.month, period.day]);

  const {
    data: analytics,
    isLoading,
    isSuccess,
    isError,
    refetch,
    isFetching,
  } = useAnalyticsData({
    page: currentPage,
    limit: 10,
    day: period.day ? String(period.day) : undefined,
    month: String(period.month),
    year: String(period.year),
  });

  const stats = analytics?.summary;
  const orderChartData = analytics?.orderValueChart ?? [];
  const incentiveChartData = analytics?.incentiveSpendChart ?? [];
  const totalPages = analytics?.vendorPerformance?.pagination?.totalPages ?? 1;

  const periodLabel = period.day
    ? new Date(period.year, period.month - 1, period.day).toLocaleDateString(
        "en-US",
        { month: "short", day: "numeric", year: "numeric" },
      )
    : new Date(period.year, period.month - 1, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });

  const handlePrevMonth = () => {
    onPeriodChange({
      year: period.month === 1 ? period.year - 1 : period.year,
      month: period.month === 1 ? 12 : period.month - 1,
      day: undefined,
    });
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    onPeriodChange({
      year: period.month === 12 ? period.year + 1 : period.year,
      month: period.month === 12 ? 1 : period.month + 1,
      day: undefined,
    });
  };

  const handleClearDay = () => {
    onPeriodChange({ ...period, day: undefined });
  };

  // Scroll only when the user actually changes page via Pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const trendIcon = (trend: TrendType) => {
    if (trend === "UP") return "▲";
    if (trend === "DOWN") return "▼";
    return "";
  };

  const monthSelector = (
    <div className="flex items-center gap-3 mb-4 text-xs text-gray-600">
      <button
        onClick={handlePrevMonth}
        className="p-1 hover:bg-gray-100 rounded transition"
        aria-label="Previous month"
      >
        <ChevronLeft className="size-4" />
      </button>

      <span className="font-medium text-gray-700 min-w-[100px] text-center">
        {periodLabel}
      </span>

      <button
        onClick={handleNextMonth}
        disabled={isCurrentMonth}
        className="p-1 hover:bg-gray-100 rounded transition disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Next month"
      >
        <ChevronRight className="size-4" />
      </button>

      {period.day && (
        <button
          onClick={handleClearDay}
          className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-600 hover:bg-orange-100 transition"
          aria-label="Clear selected day"
        >
          Day view
          <X className="size-3" />
        </button>
      )}
    </div>
  );

  return (
    <div>
      {/* Stat Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
        <StatCard
          title="Completed order value"
          loading={isLoading}
          value={`₦${stats?.completedOrderValue.value.toLocaleString() ?? 0}`}
          footerColor={
            TREND_COLORS[stats?.completedOrderValue.trend ?? "UNCHANGED"]
          }
          footerLabel={`${trendIcon(stats?.completedOrderValue.trend ?? "UNCHANGED")} ${stats?.completedOrderValue.change ?? 0}% vs previous period`}
        />
        <StatCard
          title="Average order value"
          loading={isLoading}
          value={`₦${stats?.averageOrderValue.value.toLocaleString() ?? 0}`}
          footerColor={
            TREND_COLORS[stats?.averageOrderValue.trend ?? "UNCHANGED"]
          }
          footerLabel={`${trendIcon(stats?.averageOrderValue.trend ?? "UNCHANGED")} ${stats?.averageOrderValue.change ?? 0}% vs previous period`}
        />
        <StatCard
          title="Cancellation rate"
          loading={isLoading}
          value={`${stats?.cancellationRate.value.toLocaleString() ?? "0"}%`}
          footerColor={
            TREND_COLORS[stats?.cancellationRate.trend ?? "UNCHANGED"]
          }
          footerLabel={`${trendIcon(stats?.cancellationRate.trend ?? "UNCHANGED")} ${stats?.cancellationRate.change ?? 0} pts vs previous period`}
        />
        <StatCard
          title="Discount rate"
          loading={isLoading}
          value={`${stats?.discountRate.value.toLocaleString() ?? "0"}%`}
          footerColor={TREND_COLORS[stats?.discountRate.trend ?? "UNCHANGED"]}
          footerLabel={`${trendIcon(stats?.discountRate.trend ?? "UNCHANGED")} ${stats?.discountRate.change ?? 0} pts vs previous period`}
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-4 mt-5">
        <div className="border rounded-[16px] p-4">
          <div className="flex items-center justify-between border-b pb-3 mb-4">
            <h3 className="text-sm font-semibold">Order value</h3>
          </div>
          {monthSelector}
          <OrderValueChart data={orderChartData} />
        </div>

        <div className="border rounded-[16px] p-4">
          <div className="flex items-center justify-between border-b pb-3 mb-4">
            <h3 className="text-sm font-semibold">Incentive spend</h3>
          </div>
          {monthSelector}
          <IncentiveSpendChart data={incentiveChartData} />
        </div>
      </div>

      {/* Vendor Performance Section */}
      <h2 className="my-5 pl-4 text-base font-bold">Vendor performance</h2>

      <div ref={tableRef} className="border rounded-[16px] scroll-mt-4">
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          <VendorPerformanceTable
            data={analytics?.vendorPerformance.data ?? []}
            isLoading={isLoading}
            isSuccess={isSuccess}
            isError={isError}
            onRetry={refetch}
          />
          <div className="px-4 py-3">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              isFetching={isFetching}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
