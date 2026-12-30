"use client";

import { Download, Search } from "lucide-react";
import { Button } from "../ui/button";
import Pagination from "../vendor/Pagination";
import StatCard from "../dashboard/StatCard";
import { useEffect, useRef, useState } from "react";
import {
  useVendorData,
  useVendorPromoStats,
} from "@/lib/hooks/queries/useTransactions";
import VendorTxPromoTable from "./VendorTxPromoTable";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import type { ActivePromoVendor } from "@/lib/services/transaction.service";

export const formatStatusLabel = (status: string) => {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

const limit = 10;

const VENDOR_PROMO_EXPORT_COLUMNS: ExportColumn<ActivePromoVendor>[] = [
  { header: "Business Name", accessor: (v) => v.businessName },
  { header: "Business Category", accessor: (v) => v.businessCategory },
  { header: "Business Address", accessor: (v) => v.businessAddress },
  {
    header: "Promo Start Date",
    accessor: (v) => v.promotions[0]?.startDate ?? "",
  },
  {
    header: "Promo End Date",
    accessor: (v) => v.promotions[0]?.endDate ?? "",
  },
  {
    header: "Discount (%)",
    accessor: (v) => v.promotions[0]?.percentageValue ?? 0,
  },
  {
    header: "Promo Status",
    accessor: (v) => formatStatusLabel(v.promotions[0]?.status ?? "") || "—",
  },
];

const VendorDiscounts = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);

  const { data: stats, isLoading: isStatsLoading } = useVendorPromoStats();
  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    useVendorData(currentPage, limit, debouncedSearch);

  const tableRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const promoData = data?.data ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;

  // Reset to page 1 when the debounced search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const onRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}/promotion`);
  };

  const queryData = {
    currentPage,
    limit,
    searchQuery: debouncedSearch,
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    exportToExcel({
      data: promoData,
      columns: VENDOR_PROMO_EXPORT_COLUMNS,
      filename: "vendor-promotions",
      sheetName: "Promotions",
    });
  };

  return (
    <div className="mt-5.5">
      {/* Stat cards */}
      <div className="mb-10 grid md:grid-cols-2 gap-3">
        <StatCard
          title="Total Active Promos"
          loading={isStatsLoading}
          value={Number(stats?.totalActivePromo ?? "0").toLocaleString()}
          color="text-green-500"
        />
        <StatCard
          title="Average Promo Percentage"
          loading={isStatsLoading}
          value={`${Number(stats?.averagePromoPercent ?? "0").toLocaleString()}%`}
          color="text-green-500"
        />
      </div>

      {/* Toolbar */}
      <div ref={tableRef} className="mt-4 border rounded-[16px] scroll-mt-4">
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

        {/* Table */}
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          <VendorTxPromoTable
            data={promoData}
            queryData={queryData}
            isLoading={isLoading}
            isSuccess={isSuccess}
            isError={isError}
            onRetry={refetch}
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
};

export default VendorDiscounts;
