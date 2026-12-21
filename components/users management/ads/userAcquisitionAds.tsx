"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import Pagination from "@/components/vendor/Pagination";
import { useUserAcquisitionAds } from "@/lib/hooks/queries/useUsers";
import { useDebounce } from "@/lib/hooks/useDebounce";
import type { AnalyticsPeriod } from "@/app/(dashboard)/users-management/page";
import UserAcquisitionAdsCharts from "./UserAcquisitionAdsCharts";
import AdsVisitorsTable from "./AdsVisitorsTable";
// import AdsVisitorsTable from "./AdsVisitorsTable";

interface Props {
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
}

export default function UserAcquisitionAds({ period, onPeriodChange }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const tableRef = useRef<HTMLDivElement>(null);

  const debouncedSearch = useDebounce(searchQuery, 400);

  // Reset pagination when period or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [period.year, period.month, period.day, debouncedSearch]);

  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    useUserAcquisitionAds({
      page: currentPage,
      limit: 10,
      month: String(period.month),
      year: String(period.year),
      day: period.day ? String(period.day) : undefined,
      search: debouncedSearch || undefined,
    });

  const summary = data?.summary;
  const trendData = data?.acquisitionTrend ?? [];
  const visitors = data?.visitors ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Stat Cards */}
      <div className="grid md:grid-cols-2 gap-3 mt-5">
        <StatCard
          title="Visitors from ads"
          loading={isLoading}
          value={summary?.visitorsFromAds?.toLocaleString() ?? "0"}
          footerLabel={`${summary?.firstTimeVisitors?.toLocaleString() ?? "0"} first-time this period`}
        />
        <StatCard
          title="Unique visitors"
          loading={isLoading}
          value={summary?.uniqueVisitors?.toLocaleString() ?? "0"}
          footerLabel={`${summary?.visitsPerVisitor ?? 0} visits per visitor`}
        />
      </div>

      {/* Chart (owns its own period popover using shared period props) */}
      <UserAcquisitionAdsCharts
        trendData={trendData}
        period={period}
        onPeriodChange={onPeriodChange}
      />

      {/* Visitors Table & Search */}
      <div
        ref={tableRef}
        className="border rounded-[16px] bg-white scroll-mt-4 mt-6"
      >
        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">
            Ad Visitors (
            {(data?.pagination?.total ?? visitors.length).toLocaleString()})
          </h3>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search visitor ID, IP or user agent..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 h-9 bg-white border border-gray-200 rounded-full text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-400"
            />
          </div>
        </div>

        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          <AdsVisitorsTable
            data={visitors}
            isLoading={isLoading}
            isSuccess={isSuccess}
            isError={isError}
            onRetry={refetch}
          />

          {isSuccess && totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                isFetching={isFetching}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
