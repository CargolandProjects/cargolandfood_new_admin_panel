"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import MenuTabs, { MenuTab } from "@/components/vendor/menu/MenuTabs";
import Pagination from "@/components/vendor/Pagination";
import { useAllUsers } from "@/lib/hooks/queries/useUsers";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { UserAcquisitionCategory } from "@/lib/services/users.service";
import AllUsersTable from "./AllUsersTable";

const CATEGORY_DEFS: { id: UserAcquisitionCategory; name: string }[] = [
  { id: "ALL", name: "All" },
  { id: "CUSTOMERS", name: "Customers" },
  { id: "VENDORS", name: "Restaurant owners" },
  { id: "RIDERS", name: "Riders" },
];

export default function AllUsers() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeCategory, setActiveCategory] =
    useState<UserAcquisitionCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryCounts, setCategoryCounts] = useState<
    Partial<Record<UserAcquisitionCategory, number>>
  >({});
  const tableRef = useRef<HTMLDivElement>(null);

  const debouncedSearch = useDebounce(searchQuery, 400);

  // Reset pagination when category or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, debouncedSearch]);

  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    useAllUsers({
      page: currentPage,
      limit: 10,
      category: activeCategory === "ALL" ? undefined : activeCategory,
      search: debouncedSearch || undefined,
    });

  const users = data?.users ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;

  // Cache the total per category once its own request settles.
  // `isFetching` guard prevents storing the previous (placeholder) total
  // under the newly selected category while it is still loading.
  useEffect(() => {
    if (!isSuccess || isFetching) return;
    setCategoryCounts((prev) =>
      prev[activeCategory] === total
        ? prev
        : { ...prev, [activeCategory]: total },
    );
  }, [isSuccess, isFetching, activeCategory, total]);

  const categoryTabs: MenuTab[] = CATEGORY_DEFS.map((cat) => ({
    id: cat.id,
    name: cat.name,
    count: categoryCounts[cat.id],
  }));

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mt-5 md:mt-5.5">
      {/* Category tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="max-w-xl w-full min-w-0">
          <MenuTabs
            tabs={categoryTabs}
            activeTab={activeCategory}
            onChange={(id) => setActiveCategory(id as UserAcquisitionCategory)}
          />
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 h-10 bg-white border border-gray-200 rounded-full text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-400"
          />
        </div>
      </div>

      {/* Table container */}
      <div
        ref={tableRef}
        className="border rounded-[16px] bg-white scroll-mt-4 overflow-hidden"
      >
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          <AllUsersTable
            data={users}
            isLoading={isLoading}
            isSuccess={isSuccess}
            isError={isError}
            onRetry={refetch}
          />

          {isSuccess && totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100">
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
