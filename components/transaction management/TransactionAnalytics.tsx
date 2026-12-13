"use client";

import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import VendorsTable from "@/components/vendor/VendorsTable";
import { formatIncome } from "@/lib/api/dashboard";
import { useAnalyticsData } from "@/lib/hooks/queries/useTransactions";
import {
  useAllVendorsStats,
  useDashboard,
  useVendors,
} from "@/lib/hooks/queries/useVendor";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { TrendType } from "@/lib/services/transaction.service";
import { Download, SlidersHorizontal, SortDesc } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type VendorAction = "view" | "createMenu" | "delete";

const TREND_COLORS: Record<TrendType, string> = {
  UP: "text-[#328420]",
  DOWN: "text-[#DF1C41]",
  UNCHANGED: "text-gray-500",
};

export default function TransactionAnalytics() {
  const [currentPage, setCurrentPage] = useState(1);
  const [queries, setQueries] = useState({
    day: "",
    month: "",
    year: "",
    date: "",
  });
  const router = useRouter();

  const { data: analytics, isLoading } = useAnalyticsData({
    page: currentPage,
    limit: 10,
    date: queries.date,
    day: queries.day,
    month: queries.month,
    year: queries.year,
  });

  const stats = analytics?.summary;
  // const pagination = data?.pagination;
  const totalPages = 5;

  const onRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}`);
  };

  const onAction = (action: VendorAction, vendorId: string) => {
    if (action === "view") router.push(`/vendor-management/${vendorId}`);
    if (action === "createMenu")
      router.push(`/vendor-management/${vendorId}/menu/create-menu`);
    if (action === "delete") {
    }
  };

  const trendIcon = (trend: TrendType) => {
    if (trend === "UP") return "▲";
    if (trend === "DOWN") return "▼";
    if (trend === "UNCHANGED") return "";
  };

  return (
    <div>
      {/*  Stat cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Completed order value"
          loading={isLoading}
          value={`₦${stats?.completedOrderValue.value.toLocaleString() ?? 0}`}
          footerColor={
            TREND_COLORS[stats?.completedOrderValue.trend ?? "UNCHANGED"]
          }
          footerLabel={`${trendIcon(stats?.completedOrderValue.trend ?? "UNCHANGED")} ${stats?.completedOrderValue.change ?? 0} pts vs previous period`}
        />
        <StatCard
          title="Average order value"
          loading={isLoading}
          value={`₦${stats?.averageOrderValue.value.toLocaleString() ?? 0}`}
          footerColor={
            TREND_COLORS[stats?.averageOrderValue.trend ?? "UNCHANGED"]
          }
          footerLabel={`${trendIcon(stats?.averageOrderValue.trend ?? "UNCHANGED")} ${stats?.averageOrderValue.change ?? 0} pts vs previous period`}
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

      <h2 className="my-5 pl-4 text-base font-bold">Vendor performance</h2>

      <div className="border rounded-[16px]">
        {/* search & action buttons */}
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          {/* <div className="relative w-full md:max-w-91">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
            />
          </div> */}

          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <SlidersHorizontal className="size-4" />
              Filter
            </Button>
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <SortDesc className="size-4" />
              Sort By
            </Button>
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <Download className="size-4" />
              Export
            </Button>
          </div>
        </div>

        <div>
          {/* <VendorsTable
            vendors={vendors || []}
            isLoading={isLoadingVendors}
            isError={isError}
            isSuccess={isSuccess}
            onRetry={refetch}
            onAction={onAction}
            onRowClick={onRowClick}
          /> */}

          <div className="px-4 py-3">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
