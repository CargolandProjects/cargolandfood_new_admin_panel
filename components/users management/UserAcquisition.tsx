import React, { useRef, useState } from "react";
import StatCard from "../dashboard/StatCard";
import { useUserAcquisitionData } from "@/lib/hooks/queries/useUsers";
import { TrendType } from "@/lib/services/transaction.service";
import Pagination from "../vendor/Pagination";

// const TREND_COLORS: Record<TrendType, string> = {
//   UP: "text-[#328420]",
//   DOWN: "text-[#DF1C41]",
//   UNCHANGED: "text-gray-500",
// };

interface TrendBadgeProps {
  change: number | null | undefined;
}

const TrendBadge = ({ change }: TrendBadgeProps) => {
  if (change === null || change === undefined) return null;

  const isDown = change < 0;
  const isUp = change > 0;
  const absValue = Math.abs(change);

  if (!isUp && !isDown) {
    return (
      <span className="inline-flex self-center items-center rounded-[6px] bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-500">
        0%
      </span>
    );
  }

  return (
    <span
      className={`inline-flex self-center items-center gap-1 rounded-[6px] px-2 py-1 text-xs font-semibold ${
        isDown ? "bg-[#FDECEC] text-[#DF1C41]" : "bg-[#E6F4EA] text-[#328420]"
      }`}
    >
      <span className="text-[10px] leading-none">{isDown ? "▼" : "▲"}</span>
      {absValue.toFixed(1)}%
    </span>
  );
};

const UserAcquisition = () => {
  const now = new Date();
  const [currentPage, setCurrentPage] = useState(1);
  const tableRef = useRef<HTMLDivElement>(null); // declared before effects

  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    useUserAcquisitionData({
      page: currentPage,
      limit: 10,
    });

  const stats = data?.summary;
  const totalPages = 1;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Stat Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
        <StatCard
          title="All new users"
          loading={isLoading}
          value={stats?.allNewUsers?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.allNewUsers} />}
          footerLabel={`${stats?.allRegistered?.toLocaleString() ?? "0"} registered in total`}
        />

        <StatCard
          title="New customers"
          loading={isLoading}
          value={stats?.newCustomers?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.newCustomers} />}
          footerLabel={`${stats?.totalCustomers?.toLocaleString() ?? "0"} registered in total`}
        />

        <StatCard
          title="Vendors registered"
          loading={isLoading}
          value={stats?.vendorsRegistered?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.vendorsRegistered} />}
          footerLabel={`${stats?.vendorsOnboarded.toLocaleString() ?? 0} onboarded · ${stats?.vendorsPending.toLocaleString() ?? 0} pending`}
        />

        <StatCard
          title="Riders registered"
          loading={isLoading}
          value={stats?.ridersRegistered?.toLocaleString() ?? "0"}
          subtext={<TrendBadge change={stats?.trends?.ridersRegistered} />}
          footerLabel={`${stats?.ridersOnboarded ?? 0} onboarded · ${stats?.ridersPending ?? 0} pending`}
        />
      </div>

      <div ref={tableRef} className="border rounded-[16px] scroll-mt-4">
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          {/* <VendorPerformanceTable
            data={analytics?.vendorPerformance.data ?? []}
            isLoading={isLoading}
            isSuccess={isSuccess}
            isError={isError}
            onRetry={refetch}
          /> */}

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
};

export default UserAcquisition;
