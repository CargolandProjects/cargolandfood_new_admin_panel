"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Download, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import { useDebounce } from "@/lib/hooks/useDebounce";
import {
  useActiveVendors,
  usePendingVendors,
  useDeclinedVendors,
} from "@/lib/hooks/queries/useVendor";
import {
  useApproveVendor,
  useRejectVendor,
} from "@/lib/hooks/mutations/useMutateVendor";
import { cn } from "@/lib/utils";
import PendingVendorsTable from "@/components/vendor/requests/PendingVendorsTable";
import ActiveVendorsTable from "@/components/vendor/requests/ActiveVendorsTable";
import DeclinedVendorsTable from "@/components/vendor/requests/DeclinedVendorsTable";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import type { VendorListVendor } from "@/lib/services/vendor.service";

const tabs = [
  { id: "pending-requests", name: "Pending Request" },
  { id: "approved-requests", name: "Approved Request" },
  { id: "declined-requests", name: "Decline Request" },
] as const;

type VendorRequestTab = (typeof tabs)[number]["id"];
type VendorRequestAction = "Approve" | "Reject";

const VENDOR_EXPORT_COLUMNS: ExportColumn<VendorListVendor>[] = [
  { header: "Business Name", accessor: (v) => v.businessName },
  {
    header: "Owner",
    accessor: (v) => [v.firstName, v.lastName].filter(Boolean).join(" "),
  },
  { header: "Business Email", accessor: (v) => v.businessEmail },
  { header: "Mobile Number", accessor: (v) => v.mobileNumber },
  { header: "Business Category", accessor: (v) => v.businessCategory },
  { header: "Business Address", accessor: (v) => v.businessAddress },
  { header: "Status", accessor: (v) => (v.isActive ? "Active" : "Inactive") },
  { header: "Joined", accessor: (v) => v.createdAt },
];

export default function VendorRequestsPage() {
  const [activeTab, setActiveTab] =
    useState<VendorRequestTab>("pending-requests");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVendorId, setActiveVendorId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(searchQuery);
  const router = useRouter();
  const tableRef = useRef<HTMLDivElement>(null);

  // All 3 hooks mounted so tab counts are always available
  const pendingQuery = usePendingVendors(currentPage, 10, debouncedSearch);
  const activeQuery = useActiveVendors(currentPage, 10, debouncedSearch);
  const declinedQuery = useDeclinedVendors(currentPage, 10, debouncedSearch);

  const currentQuery =
    activeTab === "pending-requests"
      ? pendingQuery
      : activeTab === "approved-requests"
        ? activeQuery
        : declinedQuery;

  const vendors = currentQuery.data?.data ?? [];
  const pagination = currentQuery.data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  const counts: Record<VendorRequestTab, number> = useMemo(
    () => ({
      "pending-requests": pendingQuery.data?.pagination?.total ?? 0,
      "approved-requests": activeQuery.data?.pagination?.total ?? 0,
      "declined-requests": declinedQuery.data?.pagination?.total ?? 0,
    }),
    [pendingQuery.data, activeQuery.data, declinedQuery.data],
  );

  const { mutate: approveVendor, isPending: isApproving } = useApproveVendor();
  const { mutate: rejectVendor, isPending: isRejecting } = useRejectVendor();

  const handleAction = (action: VendorRequestAction, vendorId: string) => {
    if (!vendorId) {
      toast.error("Missing vendor ID");
      return;
    }
    setActiveVendorId(vendorId);

    if (action === "Approve") {
      approveVendor(vendorId, {
        onSettled: () => setActiveVendorId(null),
      });
    } else {
      rejectVendor(vendorId, {
        onSettled: () => setActiveVendorId(null),
      });
    }
  };

  const handleRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}`);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    const filename = `vendor-${activeTab.replace("-requests", "")}-requests`;
    exportToExcel({
      data: vendors,
      columns: VENDOR_EXPORT_COLUMNS,
      filename,
      sheetName: "Vendor Requests",
    });
  };

  return (
    <div>
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="h-auto gap-1 rounded-md border-gray-200 p-2 text-xs text-neutral-500"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <h1 className="text-lg font-bold text-gray-900">All Requests</h1>
        </div>
      </div>

      {/* Inline Box Tabs (matches RiderRequestsPage) */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
              }}
              className={cn(
                "inline-flex items-center gap-2.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "border-[#FDE7DA] bg-[#FEF3EB]/50 text-gray-900"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
              )}
            >
              <span>{tab.name}</span>
              <span
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold",
                  isActive
                    ? "bg-[#FDE7DA] text-[#F05A00]"
                    : "bg-gray-100 text-gray-500",
                )}
              >
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table container */}
      <div
        ref={tableRef}
        className="mt-6 border rounded-[16px] scroll-mt-4 bg-white"
      >
        {/* Toolbar */}
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <div className="relative w-full md:max-w-91">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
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
            currentQuery.isFetching && !currentQuery.isLoading
              ? "opacity-60 transition-opacity"
              : ""
          }
        >
          {activeTab === "pending-requests" && (
            <PendingVendorsTable
              vendors={vendors}
              isLoading={currentQuery.isLoading}
              isSuccess={currentQuery.isSuccess}
              isError={currentQuery.isError}
              isActions={{ isApproving, isRejecting }}
              onRetry={currentQuery.refetch}
              onAction={handleAction}
              onRowClick={handleRowClick}
              activeId={activeVendorId}
            />
          )}

          {activeTab === "approved-requests" && (
            <ActiveVendorsTable
              vendors={vendors}
              isLoading={currentQuery.isLoading}
              isSuccess={currentQuery.isSuccess}
              isError={currentQuery.isError}
              onRetry={currentQuery.refetch}
              onAction={handleAction}
              onRowClick={handleRowClick}
              activeId={activeVendorId}
              setActiveId={setActiveVendorId}
            />
          )}

          {activeTab === "declined-requests" && (
            <DeclinedVendorsTable
              vendors={vendors}
              isLoading={currentQuery.isLoading}
              isSuccess={currentQuery.isSuccess}
              isError={currentQuery.isError}
              onRetry={currentQuery.refetch}
            />
          )}

          {currentQuery.isSuccess && totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                isFetching={currentQuery.isFetching}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
