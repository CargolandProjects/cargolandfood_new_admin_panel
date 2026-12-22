"use client";

import StatCard from "@/components/dashboard/StatCard";
import OrdersTable from "@/components/order-management/OrdersTable";
import { Button } from "@/components/ui/button";
import MenuTabs, { MenuTab } from "@/components/vendor/menu/MenuTabs";
import Pagination from "@/components/vendor/Pagination";
import { useAllOrders, useOrdersStats } from "@/lib/hooks/queries/useOrders";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { OrderStatus } from "@/lib/services/order.service";
import { ORDER_STATUS_LABELS } from "@/lib/utils";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type OrderStatusFilter = "ALL" | OrderStatus;

const ORDER_STATUSES: OrderStatus[] = [
  "NEW",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "ASSIGN_TO_RIDER",
  "RIDER_ACCEPTED",
  "PICKUP_ORDER",
  "RIDER_OUTSIDE",
  "PICKUP",
  "DELIVERED",
  "CANCELLED",
];

export default function OrderManagementPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeStatus, setActiveStatus] = useState<OrderStatusFilter>("ALL");
  const [allTotalCount, setAllTotalCount] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);

  const tableRef = useRef<HTMLDivElement>(null);

  const { data: stats, isLoading } = useOrdersStats();

  const {
    data,
    isLoading: isOrdersLoading,
    isSuccess,
    isError,
    refetch,
    isFetching,
  } = useAllOrders({
    page: currentPage,
    limit: 10,
    search: debouncedSearch || undefined,
    status: activeStatus === "ALL" ? undefined : activeStatus,
  });

  const orders = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const totalPages = data?.meta?.totalPages ?? 1;

  // Reset to page 1 when filter/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeStatus, debouncedSearch]);

  // Persist All count once we've fetched the ALL view
  useEffect(() => {
    if (isSuccess && activeStatus === "ALL") {
      setAllTotalCount(total);
    }
  }, [isSuccess, activeStatus, total]);

  // Build tabs per your count rules
  const statusTabs: MenuTab[] = [
    {
      id: "ALL",
      name: "All",
      // Keep showing the last known All total once loaded, but don't show 0 while first loading
      count:
        allTotalCount ??
        (activeStatus === "ALL" && isSuccess && !isFetching
          ? total
          : undefined),
    },
    ...ORDER_STATUSES.map((status) => ({
      id: status,
      name: ORDER_STATUS_LABELS[status] ?? status,
      // Only show when this status is active AND its own request has finished
      count:
        activeStatus === status && isSuccess && !isFetching ? total : undefined,
    })),
  ];

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Stat cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Orders"
          loading={isLoading}
          value={stats?.totalOrders?.toLocaleString() ?? "0"}
          subtext="Orders"
        />
        <StatCard
          title="Ongoing Orders"
          loading={isLoading}
          value={stats?.pendingOrders?.toLocaleString() ?? "0"}
          subtext="New Orders"
        />
        <StatCard
          title="Cancelled Orders"
          loading={isLoading}
          value={stats?.cancelledOrders?.toLocaleString() ?? "0"}
          subtext="Orders"
        />
        <StatCard
          title="Completed Orders"
          loading={isLoading}
          value={stats?.completedOrders?.toLocaleString() ?? "0"}
          subtext="Orders"
        />
      </div>

      {/* Status filter tabs */}
      <div className="mt-5">
        <MenuTabs
          tabs={statusTabs}
          activeTab={activeStatus}
          onChange={(id) => setActiveStatus(id as OrderStatusFilter)}
        />
      </div>

      {/* Table container */}
      <div ref={tableRef} className="mt-4 border rounded-[16px] scroll-mt-4">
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

        {/* Table + pagination */}
        <div
          className={
            isFetching && !isOrdersLoading
              ? "opacity-60 transition-opacity"
              : ""
          }
        >
          <OrdersTable
            data={orders}
            isLoading={isOrdersLoading}
            isSuccess={isSuccess}
            isError={isError}
            onRetry={refetch}
          />

          {isSuccess && totalPages > 1 && (
            <div className="px-4 py-3">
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
