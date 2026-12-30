"use client";

import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import VendorsTable from "@/components/vendor/VendorsTable";
import {
  useActiveVendors,
  useAllVendorsStats,
  usePendingVendors,
} from "@/lib/hooks/queries/useVendor";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import type { VendorListVendor } from "@/lib/services/vendor.service";
import { Download, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type VendorAction = "view" | "createMenu" | "delete";

const VENDOR_EXPORT_COLUMNS: ExportColumn<VendorListVendor>[] = [
  { header: "Business Name", accessor: (v) => v.businessName },
  {
    header: "Owner",
    accessor: (v) => [v.firstName, v.lastName].filter(Boolean).join(" "),
  },
  { header: "Business Email", accessor: (v) => v.businessEmail },
  { header: "Mobile Number", accessor: (v) => v.mobileNumber },
  { header: "Business Category", accessor: (v) => v.businessCategory },
  { header: "Total Orders", accessor: (v) => v.totalOrders },
  { header: "Revenue", accessor: (v) => Number(v.revenue) },
  { header: "Pending Payout", accessor: (v) => Number(v.pendingPayout) },
  { header: "Rating", accessor: (v) => v.rating },
  { header: "Status", accessor: (v) => (v.isActive ? "Active" : "Inactive") },
  { header: "Joined", accessor: (v) => v.createdAt },
];

export default function VendorManagementPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);
  const router = useRouter();

  const {
    data,
    isLoading: isLoadingVendors,
    refetch,
    isFetching,
    isError,
    isSuccess,
  } = useActiveVendors(currentPage, 10, debouncedSearch);
  const { data: stats, isLoading } = useAllVendorsStats();
  const {
    data: pendingVendors,
    isLoading: isLoadingPending,
    isError: isPendingError,
  } = usePendingVendors();

  const pendingCount = pendingVendors?.pagination.total ?? 0;
  const tableRef = useRef<HTMLDivElement>(null);

  const vendors = data?.data;
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [debouncedSearch]);

  const onRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}`);
  };

  const onAction = (action: VendorAction, vendorId: string) => {
    if (action === "view") router.push(`/vendor-management/${vendorId}`);
    if (action === "createMenu")
      router.push(`/vendor-management/${vendorId}/menu/create-menu`);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    exportToExcel({
      data: vendors ?? [],
      columns: VENDOR_EXPORT_COLUMNS,
      filename: "vendors",
      sheetName: "Vendors",
    });
  };

  return (
    <div>
      {/* Top Actions */}
      <div className="mt-1 flex justify-end">
        <div className="flex items-center gap-3">
          <Button
            onClick={() => router.push("/vendor-management/requests")}
            variant="outline"
            className="p-2.5 h-auto text-base font-medium leading-5 rounded-md border-2 border-gray-100 gap-2"
          >
            All Request
            <span
              className={`${isLoadingPending ? "animate-pulse text-gray-500 bg-gray-100" : "bg-primary/10 text-primary"} ${isPendingError ? "text-gray-500! bg-gray-100!" : ""} inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold`}
            >
              {pendingCount ?? 0}
            </span>
          </Button>
          <Button
            onClick={() => router.push("/vendor-management/add-vendor")}
            size="sm"
            className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
          >
            Add vendor
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="mt-5 grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Vendors"
          loading={isLoading}
          value={String(stats?.totalVendor ?? 0)}
          subtext={"Vendors"}
        />
        <StatCard
          title="Active Vendors"
          loading={isLoading}
          value={String(stats?.totalActiveVendor ?? 0)}
          subtext={"Active"}
        />
        <StatCard
          title="Pending Approvals"
          loading={isLoading}
          value={String(stats?.pendingVendor ?? 0)}
          subtext={"Pending"}
        />
        <StatCard
          title="Newly Joined"
          loading={isLoading}
          value={String(stats?.newlyJoinedVendor ?? 0)}
          subtext={"Joined vendors"}
        />
      </div>

      <h2 className="my-5 pl-4 text-base font-bold">All Vendors</h2>

      <div className="border rounded-[16px]">
        {/* Search & Export */}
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

        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          <VendorsTable
            vendors={vendors || []}
            isLoading={isLoadingVendors}
            isError={isError}
            isSuccess={isSuccess}
            onRetry={refetch}
            onAction={onAction}
            onRowClick={onRowClick}
          />

          {isSuccess && totalPages > 1 && (
            <div className="px-4 py-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                isFetching={isFetching}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
