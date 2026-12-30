"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Download, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import { useDebounce } from "@/lib/hooks/useDebounce";
import {
  useAllApprovedRiders,
  useAllDeclinedRiders,
  useAllPendingRiders,
} from "@/lib/hooks/queries/useRiders";
import {
  useApproveRiders,
  useRejectRiders,
} from "@/lib/hooks/mutations/useMutateRider";
import { cn } from "@/lib/utils";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import RiderRequestsTable, {
  RiderRequestAction,
} from "@/components/dispatcher-management/RiderRequestsTable";
import type { AdminApprovalStatus, Rider } from "@/lib/services/rider.service";
import type { PaginationMeta } from "@/lib/services/vendor.service";

const tabs = [
  { id: "pending-requests", name: "Pending Request" },
  { id: "approved-requests", name: "Approved Request" },
  { id: "declined-requests", name: "Decline Request" },
] as const;

type RiderRequestTab = (typeof tabs)[number]["id"];

const APPROVAL_LABELS: Record<AdminApprovalStatus, string> = {
  APPROVE: "Approved",
  PENDING: "Pending Approval",
  REJECT: "Declined",
};

const RIDER_REQUEST_EXPORT_COLUMNS: ExportColumn<Rider>[] = [
  { header: "Vehicle Owner", accessor: (r) => r.fullName },
  { header: "Vehicle Type", accessor: (r) => r.vehicleType },
  { header: "Mobile Number", accessor: (r) => r.phoneNumber },
  { header: "Email Address", accessor: (r) => r.emailAddress },
  {
    header: "Join Date",
    accessor: (r) => r.createdAt,
  },
  {
    header: "Status",
    accessor: (r) => APPROVAL_LABELS[r.adminApproved] ?? r.adminApproved,
  },
];

export default function RiderRequestsPage() {
  const [activeTab, setActiveTab] =
    useState<RiderRequestTab>("pending-requests");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRiderId, setActiveRiderId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(searchQuery);

  const router = useRouter();
  const tableRef = useRef<HTMLDivElement>(null);

  // Keep all three queries mounted so tab counts are always available
  const pendingQuery = useAllPendingRiders({
    page: currentPage,
    limit: 10,
    search: debouncedSearch,
  });
  const approvedQuery = useAllApprovedRiders({
    page: currentPage,
    limit: 10,
    search: debouncedSearch,
  });
  const declinedQuery = useAllDeclinedRiders({
    page: currentPage,
    limit: 10,
    search: debouncedSearch,
  });

  const activeQuery =
    activeTab === "pending-requests"
      ? pendingQuery
      : activeTab === "approved-requests"
        ? approvedQuery
        : declinedQuery;

  // Hook returns { status, message, data: Rider[], pagination? }
  const riders = activeQuery.data?.data ?? [];

  const getTotal = (q: typeof activeQuery) => {
    const pagination = (q.data as { pagination?: PaginationMeta } | undefined)
      ?.pagination;
    return pagination?.total ?? q.data?.data?.length ?? 0;
  };

  const counts: Record<RiderRequestTab, number> = useMemo(
    () => ({
      "pending-requests": getTotal(pendingQuery),
      "approved-requests": getTotal(approvedQuery),
      "declined-requests": getTotal(declinedQuery),
    }),
    [pendingQuery, approvedQuery, declinedQuery],
  );

  const pagination = (
    activeQuery.data as { pagination?: PaginationMeta } | undefined
  )?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  const { mutate: approveRider } = useApproveRiders();
  const { mutate: rejectRider } = useRejectRiders();

  const handleAction = (action: RiderRequestAction, riderId: string) => {
    if (action === "View") {
      router.push(`/dispatcher-management/${riderId}`);
      return;
    }

    if (!riderId) {
      toast.error("Missing rider ID");
      return;
    }

    setActiveRiderId(riderId);

    if (action === "Approve") {
      approveRider(riderId, {
        onSettled: () => {
          setActiveRiderId(null);
        },
      });
    }

    if (action === "Decline") {
      rejectRider(riderId, {
        onSettled: () => {
          setActiveRiderId(null);
        },
      });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    const suffix = activeTab.replace("-requests", "");
    exportToExcel({
      data: riders,
      columns: RIDER_REQUEST_EXPORT_COLUMNS,
      filename: `rider-${suffix}-requests`,
      sheetName: "Rider Requests",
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
          <h1 className="text-lg font-bold text-gray-900">All Request</h1>
        </div>
      </div>

      {/* Inline Box Tabs */}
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

      {/* Toolbar + Table */}
      <div
        ref={tableRef}
        className="mt-6 border rounded-[16px] scroll-mt-4 bg-white"
      >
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

        <div
          className={
            activeQuery.isFetching && !activeQuery.isLoading
              ? "opacity-60 transition-opacity"
              : ""
          }
        >
          <RiderRequestsTable
            riders={riders}
            activeId={activeRiderId}
            isLoading={activeQuery.isLoading}
            isSuccess={activeQuery.isSuccess}
            isError={activeQuery.isError}
            onRetry={activeQuery.refetch}
            onAction={handleAction}
            showApproveDecline={activeTab === "pending-requests"}
          />

          {activeQuery.isSuccess && totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                isFetching={activeQuery.isFetching}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
