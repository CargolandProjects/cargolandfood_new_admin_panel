"use client";

import StatCard from "@/components/dashboard/StatCard";
import OrdersTable from "@/components/order-management/OrdersTable";
import { Button } from "@/components/ui/button";
import MenuTabs, { MenuTab } from "@/components/vendor/menu/MenuTabs";
import Pagination from "@/components/vendor/Pagination";
import { useAllOrders, useOrdersStats } from "@/lib/hooks/queries/useOrders";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { Order, OrderStatus } from "@/lib/services/order.service";
import { ORDER_STATUS_LABELS } from "@/lib/utils";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import { Download, Search } from "lucide-react";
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

const TREND_COLORS: Record<"UP" | "DOWN" | "NEUTRAL", string> = {
  UP: "text-[#328420]",
  DOWN: "text-[#DF1C41]",
  NEUTRAL: "text-gray-500",
};

const TREND_ICONS: Record<"UP" | "DOWN" | "NEUTRAL", React.ReactNode> = {
  UP: <span className="text-[11px] leading-none">▲</span>,
  DOWN: <span className="text-[11px] leading-none">▼</span>,
  NEUTRAL: null,
};

const formatTrendValue = (
  direction: "UP" | "DOWN" | "NEUTRAL" | undefined,
  value: number | undefined,
  unit = "",
) => {
  if (!direction || direction === "NEUTRAL" || value == null) {
    return `0${unit}`;
  }
  const abs = Math.abs(value);
  const sign = direction === "UP" ? "+" : "-";
  return `${sign}${abs}${unit}`;
};

const ORDER_EXPORT_COLUMNS: ExportColumn<Order>[] = [
  { header: "Order Number", accessor: (o) => o.orderNumber },
  { header: "Order ID", accessor: (o) => o.id },
  { header: "Customer", accessor: (o) => o.userName },
  { header: "Customer Contact", accessor: (o) => o.userContact },
  { header: "Vendor", accessor: (o) => o.vendorName },
  { header: "Items", accessor: (o) => o.items.length },
  { header: "Subtotal", accessor: (o) => Number(o.subtotal) },
  { header: "Discount", accessor: (o) => Number(o.discountTotal) },
  { header: "Delivery Fee", accessor: (o) => Number(o.deliveryFee) },
  { header: "Service Fee", accessor: (o) => Number(o.serviceFee) },
  { header: "Total", accessor: (o) => Number(o.total) },
  {
    header: "Status",
    accessor: (o) => ORDER_STATUS_LABELS[o.status] ?? o.status,
  },
  { header: "Payment Status", accessor: (o) => o.paymentStatus },
  { header: "Payment Reference", accessor: (o) => o.paymentReference ?? "" },
  { header: "Created At", accessor: (o) => o.createdAt },
];

export default function OrderManagementPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeStatus, setActiveStatus] = useState<OrderStatusFilter>("ALL");
  const [allTotalCount, setAllTotalCount] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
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
      count:
        allTotalCount ??
        (activeStatus === "ALL" && isSuccess && !isFetching
          ? total
          : undefined),
    },
    ...ORDER_STATUSES.map((status) => ({
      id: status,
      name: ORDER_STATUS_LABELS[status] ?? status,
      count:
        activeStatus === status && isSuccess && !isFetching ? total : undefined,
    })),
  ];

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    exportToExcel({
      data: orders,
      columns: ORDER_EXPORT_COLUMNS,
      filename: `orders-${activeStatus.toLowerCase()}`,
      sheetName: "Orders",
    });
  };

  return (
    <div>
      {/* Stat cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Orders"
          loading={isLoading}
          value={stats?.totalOrders?.count?.toLocaleString() ?? "0"}
          subtext="Orders"
          footerLabel={!isLoading && Boolean(stats) ? "New orders" : undefined}
          trend={
            !isLoading && Boolean(stats)
              ? formatTrendValue(
                  stats?.totalOrders?.trend?.direction,
                  stats?.totalOrders?.trend?.percentage,
                  "%",
                )
              : undefined
          }
          trendIcon={
            TREND_ICONS[stats?.totalOrders?.trend?.direction ?? "NEUTRAL"]
          }
          color={
            TREND_COLORS[stats?.totalOrders?.trend?.direction ?? "NEUTRAL"]
          }
        />

        <StatCard
          title="Ongoing Orders"
          loading={isLoading}
          value={stats?.ongoingOrders?.count?.toLocaleString() ?? "0"}
          subtext="New Orders"
          footerLabel={
            !isLoading && Boolean(stats)
              ? (stats?.ongoingOrders?.trend?.timeAgo ?? "20 mins ago")
              : undefined
          }
          trend={
            !isLoading && Boolean(stats)
              ? formatTrendValue(
                  stats?.ongoingOrders?.trend?.direction,
                  stats?.ongoingOrders?.trend?.change,
                )
              : undefined
          }
          trendIcon={
            TREND_ICONS[stats?.ongoingOrders?.trend?.direction ?? "NEUTRAL"]
          }
          color={
            TREND_COLORS[stats?.ongoingOrders?.trend?.direction ?? "NEUTRAL"]
          }
        />

        <StatCard
          title="Cancelled Orders"
          loading={isLoading}
          value={stats?.cancelledOrders?.count?.toLocaleString() ?? "0"}
          subtext="Orders"
          footerLabel={
            !isLoading && Boolean(stats)
              ? `Cancelled in the ${
                  stats?.cancelledOrders?.trend?.period ?? "last 20 mins"
                }`
              : undefined
          }
          trend={
            !isLoading && Boolean(stats)
              ? formatTrendValue(
                  stats?.cancelledOrders?.trend?.direction,
                  stats?.cancelledOrders?.trend?.change,
                )
              : undefined
          }
          trendIcon={
            TREND_ICONS[stats?.cancelledOrders?.trend?.direction ?? "NEUTRAL"]
          }
          color={
            TREND_COLORS[stats?.cancelledOrders?.trend?.direction ?? "NEUTRAL"]
          }
        />

        <StatCard
          title="Completed Orders"
          loading={isLoading}
          value={stats?.completedOrders?.count?.toLocaleString() ?? "0"}
          subtext="Orders"
          footerLabel={
            !isLoading && Boolean(stats)
              ? `Orders completed in the ${
                  stats?.completedOrders?.trend?.period ?? "last 20 mins"
                }`
              : undefined
          }
          trend={
            !isLoading && Boolean(stats)
              ? formatTrendValue(
                  stats?.completedOrders?.trend?.direction,
                  stats?.completedOrders?.trend?.change,
                )
              : undefined
          }
          trendIcon={
            TREND_ICONS[stats?.completedOrders?.trend?.direction ?? "NEUTRAL"]
          }
          color={
            TREND_COLORS[stats?.completedOrders?.trend?.direction ?? "NEUTRAL"]
          }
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
              onClick={handleExport}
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
            selectedId={selectedId}
            setSelectedId={setSelectedId}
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
