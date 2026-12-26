"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { useRouter } from "next/navigation";
import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import DispatchersTable from "@/components/dispatcher-management/DispatchersTable";
import {
  useAllPendingRiders,
  useAllRiders,
} from "@/lib/hooks/queries/useRiders"; // adjust path if needed
import { useDebounce } from "@/lib/hooks/useDebounce";
import { Rider } from "@/lib/services/rider.service";

export type DispatcherAction = "view";

// Static stats until backend endpoint is ready
const STATIC_STATS = {
  totalDispatchers: 212,
  activeDispatchers: 5,
  onDelivery: 10,
  totalDeliveries: 20,
};

export default function DispatcherManagementPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);
  const router = useRouter();

  const { data, isLoading, isFetching, refetch, isError, isSuccess } =
    useAllRiders({
      page: currentPage,
      limit: 10,
      search: debouncedSearch || undefined,
    });

  const { data: pendingRequests, isLoading: ispendingLoading } =
    useAllPendingRiders({
      page: currentPage,
      limit: 10,
    });

  const tableRef = useRef<HTMLDivElement>(null);

  const riders = data?.data ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const pendingCount = pendingRequests?.pagination.total;

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const handleRowClick = (rider: Rider) => {
    // router.push(`/dispatcher-management/${rider.id}`);
  };

  const handleAction = (action: DispatcherAction, rider: Rider) => {
    // open dropdown / action modal
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Top Actions */}
      <div className="mt-1 flex justify-end">
        <div className="flex items-center gap-3">
          <Button
            onClick={() => router.push("/dispatcher-management/requests")}
            variant="outline"
            className="p-2.5 h-auto text-base font-medium leading-5 rounded-md border-2 border-gray-100 gap-2"
          >
            Pending request
            <span
              className={`${ispendingLoading ? "animate-pulse text-gray-500!" : ""} inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-xs font-semibold text-gray-700`}
            >
              {pendingCount ?? 0}
            </span>
          </Button>
          <Button
          onClick={() => router.push("/dispatcher-management/add-dispatcher")}
            size="sm"
            className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
          >
            Add Dispatcher Rider
          </Button>
        </div>
      </div>

      {/* Stat Cards (Static until API is ready) */}
      <div className="mt-5 grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Dispatchers"
          value={String(STATIC_STATS.totalDispatchers)}
          subtext="Dispatcher"
          footerLabel="Total Size"
          trend="+2%"
          color="text-[#328420]"
        />
        <StatCard
          title="Active Dispatchers"
          value={String(STATIC_STATS.activeDispatchers)}
          subtext="Active"
          footerLabel="Recently Active Dispatchers"
          trend="+2"
          color="text-[#328420]"
        />
        <StatCard
          title="On Delivery"
          value={String(STATIC_STATS.onDelivery)}
          subtext="On Delivery"
          footerLabel="Currently Running Delivery"
          trend="-4"
          color="text-[#DF1C41]"
        />
        <StatCard
          title="Total Deliveries"
          value={String(STATIC_STATS.totalDeliveries)}
          subtext="Riders"
          footerLabel="Currently employed and active"
          trend="+4"
          color="text-[#328420]"
        />
      </div>

      <h2 className="my-5 pl-4 text-base font-bold">All Dispatchers</h2>

      <div className="border rounded-[16px]">
        {/* Toolbar */}
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <div className="relative w-full md:max-w-91">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
            />
          </div>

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

        {/* Table + Pagination */}
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          <DispatchersTable
            data={riders}
            isLoading={isLoading}
            isError={isError}
            isSuccess={isSuccess}
            onRetry={refetch}
            onAction={handleAction}
            onRowClick={handleRowClick}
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
