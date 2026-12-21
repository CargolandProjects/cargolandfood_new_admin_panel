"use client"

import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import { useOrdersStats } from "@/lib/hooks/queries/useOrders";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { useRef, useState } from "react";

export default function OrderManagementPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);

  const { data: stats, isLoading } = useOrdersStats();
  
  const tableRef = useRef<HTMLDivElement>(null);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
   
      {/*  Stat cards */}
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

      <div className="mt-5 border rounded-[16px]">
        {/* search & action buttons */}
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

        <div>
          <div className="px-4 py-3">
            <Pagination
              currentPage={1}
              totalPages={5}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
