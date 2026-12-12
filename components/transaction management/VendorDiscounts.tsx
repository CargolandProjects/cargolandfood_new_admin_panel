import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { Button } from "../ui/button";
import Pagination from "../vendor/Pagination";
import StatCard from "../dashboard/StatCard";
import { useEffect, useRef, useState } from "react";
import { TransactionFilter } from "@/lib/services/transaction.service";
import {
  useAllTransactions,
  useVendorData,
} from "@/lib/hooks/queries/useTransactions";
import { useVendorPromoStats } from "@/lib/hooks/queries/useTransactions";
import VendorTxPromoTable from "./VendorTxPromoTable";
import { useRouter } from "next/navigation";

// Helper to make the enums look nice (e.g., "PICKUP_ORDER" -> "Pickup Order")
export const formatStatusLabel = (status: string) => {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

const limit = 10;

const VendorDiscounts = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: stats, isLoading: isStatsLoading } = useVendorPromoStats();
  const { data, isLoading, isSuccess, isError, refetch } = useVendorData(
    currentPage,
    limit,
    searchQuery,
  );

  const tableRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const router = useRouter();

  const promoData = data?.data ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;

  // 1. Scroll to top when page changes
  useEffect(() => {
    // Skip the first render so it doesn't auto-scroll when the page first loads
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Smoothly scroll to the table
    if (tableRef.current) {
      tableRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage]);

  const onRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}/promotion`);
  };

  const queryData = { currentPage, limit, searchQuery };

  return (
    <div className="mt-5.5">
      {/* Stat cards mapped to dynamic data */}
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
      <div ref={tableRef} className="mt4 border rounded-[16px] scroll-mt-4">
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <div className="relative w-full md:max-w-91">
            {/* Fixed lowercase <search> tag to <Search /> */}
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1); // Reset page on search
              }}
              className="w-full pl-11 pr-4 py-3 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <SlidersHorizontal className="size-4" /> Filter
            </Button>
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <SortDesc className="size-4" /> Sort By
            </Button>
            <Button
              variant="ghost"
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <Download className="size-4" /> Export
            </Button>
          </div>
        </div>

        {/* Table */}
        <div>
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
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDiscounts;
