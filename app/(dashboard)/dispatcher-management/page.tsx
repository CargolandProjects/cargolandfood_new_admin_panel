"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import DispatchersTable from "@/components/dispatcher-management/DispatchersTable";
import {
  useAllPendingRiders,
  useAllRiders,
  useRiderStats,
} from "@/lib/hooks/queries/useRiders";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import { Rider } from "@/lib/services/rider.service";

export type DispatcherAction = "view";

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

const getRiderDisplayStatus = (rider: Rider) => {
  if (rider.isSuspended) return "Suspended";
  if (rider.adminApproved === "PENDING") return "Pending Approval";
  if (rider.adminApproved === "REJECT") return "Declined";
  if (!rider.isActive) return "Inactive";
  return "Active";
};

const DISPATCHER_EXPORT_COLUMNS: ExportColumn<Rider>[] = [
  { header: "Full Name", accessor: (r) => r.fullName },
  { header: "Phone Number", accessor: (r) => r.phoneNumber },
  { header: "Email Address", accessor: (r) => r.emailAddress },
  { header: "Zone", accessor: (r) => r.zoneName ?? "" },
  { header: "Vehicle Type", accessor: (r) => r.vehicleType },
  { header: "Rider Type", accessor: (r) => r.riderType },
  { header: "Total Deliveries", accessor: (r) => r.totalDeliveredOrder },
  { header: "Status", accessor: (r) => getRiderDisplayStatus(r) },
  { header: "Bank Name", accessor: (r) => r.bankName || r.selectBank || "" },
  { header: "Account Number", accessor: (r) => r.accountNumber ?? "" },
  { header: "Account Name", accessor: (r) => r.accountName ?? "" },
  { header: "Joined At", accessor: (r) => r.createdAt },
];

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

  const { data: pendingRequests, isLoading: isPendingLoading } =
    useAllPendingRiders({
      page: currentPage,
      limit: 10,
    });

  const { data: stats, isLoading: isStatsLoading } = useRiderStats();

  const tableRef = useRef<HTMLDivElement>(null);

  const riders = data?.data ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const pendingCount = pendingRequests?.pagination?.total;

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const handleRowClick = (rider: Rider) => {
    router.push(`/dispatcher-management/${rider.id}`);
  };

  const handleAction = (action: DispatcherAction, rider: Rider) => {
    if (action === "view") router.push(`/dispatcher-management/${rider.id}`);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    exportToExcel({
      data: riders,
      columns: DISPATCHER_EXPORT_COLUMNS,
      filename: "dispatchers",
      sheetName: "Dispatchers",
    });
  };

  const statsLoaded = !isStatsLoading && Boolean(stats);

  const totalDispatchers = stats?.totalDispatchers;
  const activeDispatchers = stats?.activeDispatchers;
  const onDelivery = stats?.onDelivery;
  const totalDeliveries = stats?.totalDeliveries;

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
              className={`${
                isPendingLoading ? "animate-pulse text-gray-500!" : ""
              } inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-xs font-semibold text-gray-700`}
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

      {/* Stat Cards */}
      <div className="mt-5 grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Dispatchers"
          loading={isStatsLoading}
          value={totalDispatchers?.count?.toLocaleString() ?? "0"}
          subtext="Dispatcher"
          footerLabel={statsLoaded ? totalDispatchers?.label : undefined}
          trend={
            statsLoaded
              ? formatTrendValue(
                  totalDispatchers?.direction,
                  totalDispatchers?.changePercent,
                  "%",
                )
              : undefined
          }
          trendIcon={TREND_ICONS[totalDispatchers?.direction ?? "NEUTRAL"]}
          color={TREND_COLORS[totalDispatchers?.direction ?? "NEUTRAL"]}
        />

        <StatCard
          title="Active Dispatchers"
          loading={isStatsLoading}
          value={activeDispatchers?.count?.toLocaleString() ?? "0"}
          subtext="Active"
          footerLabel={statsLoaded ? activeDispatchers?.label : undefined}
          trend={
            statsLoaded
              ? formatTrendValue(
                  activeDispatchers?.direction,
                  activeDispatchers?.change,
                )
              : undefined
          }
          trendIcon={TREND_ICONS[activeDispatchers?.direction ?? "NEUTRAL"]}
          color={TREND_COLORS[activeDispatchers?.direction ?? "NEUTRAL"]}
        />

        <StatCard
          title="On Delivery"
          loading={isStatsLoading}
          value={onDelivery?.count?.toLocaleString() ?? "0"}
          subtext="On Delivery"
          footerLabel={statsLoaded ? onDelivery?.label : undefined}
          trend={
            statsLoaded
              ? formatTrendValue(onDelivery?.direction, onDelivery?.change)
              : undefined
          }
          trendIcon={TREND_ICONS[onDelivery?.direction ?? "NEUTRAL"]}
          color={TREND_COLORS[onDelivery?.direction ?? "NEUTRAL"]}
        />

        <StatCard
          title="Total Deliveries"
          loading={isStatsLoading}
          value={totalDeliveries?.count?.toLocaleString() ?? "0"}
          subtext="Riders"
          footerLabel={statsLoaded ? totalDeliveries?.label : undefined}
          trend={
            statsLoaded
              ? formatTrendValue(
                  totalDeliveries?.direction,
                  totalDeliveries?.change,
                )
              : undefined
          }
          trendIcon={TREND_ICONS[totalDeliveries?.direction ?? "NEUTRAL"]}
          color={TREND_COLORS[totalDeliveries?.direction ?? "NEUTRAL"]}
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
              onClick={handleExport}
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
