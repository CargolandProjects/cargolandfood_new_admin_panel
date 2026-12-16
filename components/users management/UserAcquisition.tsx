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
          value={stats?.allNewUsers.toLocaleString() ?? "0"}
        />
        <StatCard
          title="New customers"
          loading={isLoading}
          value={stats?.newCustomers.toLocaleString() ?? "0"}
        />

        <StatCard
          title="Vendors registered"
          loading={isLoading}
          value={stats?.vendorsRegistered.toLocaleString() ?? "0"}
        />
        <StatCard
          title="Riders registered"
          loading={isLoading}
          value={stats?.ridersRegistered.toLocaleString() ?? "0"}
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
