"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Download,
  Search,
  SlidersHorizontal,
  SortDesc,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StatCard from "@/components/dashboard/StatCard";
import Pagination from "@/components/vendor/Pagination";
import DispatcherTransactionTable from "@/components/dispatcher-management/DispatcherTransactionTable";

import {
  useRiderById,
  useRiderDetailsDashboard,
} from "@/lib/hooks/queries/useRiders";
import type { Rider } from "@/lib/services/rider.service";
import { cn, getInitials } from "@/lib/utils";

type RiderDisplayStatus = "ACTIVE" | "PENDING" | "SUSPENDED" | "INACTIVE";

const RIDER_STATUS_STYLES: Record<
  RiderDisplayStatus,
  { label: string; container: string; dot: string }
> = {
  ACTIVE: {
    label: "Active",
    container: "bg-[#E6F4EA] text-[#328420]",
    dot: "bg-[#1FA84A]",
  },
  PENDING: {
    label: "Pending",
    container: "bg-[#FEF3EB] text-[#B64504]",
    dot: "bg-[#B64504]",
  },
  SUSPENDED: {
    label: "Suspended",
    container: "bg-[#FDECEC] text-[#DF1C41]",
    dot: "bg-[#DF1C41]",
  },
  INACTIVE: {
    label: "Inactive",
    container: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
};

const getRiderDisplayStatus = (rider?: Rider): RiderDisplayStatus => {
  if (!rider) return "INACTIVE";
  if (rider.isSuspended) return "SUSPENDED";
  if (rider.adminApproved === "PENDING") return "PENDING";
  if (rider.isActive && rider.adminApproved === "APPROVE") return "ACTIVE";
  return "INACTIVE";
};

export default function DispatcherPageContent({
  dispatcherId,
}: {
  dispatcherId: string;
}) {
  const router = useRouter();
  const { data: rider, isLoading: isRiderLoading } = useRiderById(dispatcherId);
  const { data: dashboard, isLoading: isDashboardLoading } =
    useRiderDetailsDashboard(dispatcherId);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const transactions = dashboard?.payment?.vendorTransactions ?? [];

  const filteredTransactions = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return transactions;

    return transactions.filter((tx) =>
      [
        tx.reference,
        tx.description ?? "",
        tx.orderId ?? "",
        tx.type,
        tx.status,
        tx.amount,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [transactions, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / itemsPerPage),
  );

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleCopy = async (text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard?.writeText(text);
      toast.success("Account number copied");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleExport = () => {
    const headers = [
      "ID",
      "Details",
      "Type",
      "Amount",
      "Date",
      "Method",
      "Status",
    ];

    const rows = filteredTransactions.map((tx) => [
      tx.reference || tx.id,
      tx.description || tx.orderId || "",
      tx.type,
      tx.amount,
      tx.createdAt,
      "Bank transfer",
      tx.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dispatcher-${dispatcherId}-transactions.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const riderStatus = RIDER_STATUS_STYLES[getRiderDisplayStatus(rider)];

  return (
    <div>
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="p-2 gap-1 border-gray-200 text-neutral-500 text-xs rounded-md"
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </div>

      {/* Rider info card */}
      <div className="p-4 mt-6 rounded-[12px] border-8 border-gray-100 bg-white">
        <div className="px-2.5 py-3 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            {isRiderLoading ? (
              <Skeleton className="h-16 w-16 rounded-full" />
            ) : (
              <Avatar className="size-15 shrink-0">
                <AvatarImage
                  src={rider?.profileImg ?? undefined}
                  alt={rider?.fullName}
                />
                <AvatarFallback className="bg-orange-100 text-orange-600">
                  {getInitials(rider?.fullName ?? "")}
                </AvatarFallback>
              </Avatar>
            )}

            <div className="min-w-0 space-y-1">
              {isRiderLoading ? (
                <>
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3.5 w-64" />
                  <Skeleton className="h-3.5 w-72" />
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-4">
                    <h1 className="text-base font-bold">{rider?.fullName}</h1>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[10px] font-medium",
                        riderStatus.container,
                      )}
                    >
                      <span
                        className={cn("size-2 rounded-full", riderStatus.dot)}
                      />
                      {riderStatus.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span>{rider?.fullName}</span>
                    {rider?.riderType && (
                      <>
                        <span className="size-1.5 rounded-full bg-gray-300" />
                        <span>{rider.riderType}</span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span>{rider?.emailAddress}</span>
                    <span className="size-1.5 rounded-full bg-gray-300" />
                    <span>{rider?.phoneNumber}</span>
                    <span className="size-1.5 rounded-full bg-gray-300" />
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {(0).toFixed(1)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <Button
            variant="outline"
            className="px-6 py-2 h-auto text-[10px] font-medium leading-3.5 rounded-md border-primary text-primary hover:text-primary bg-[#FDE7DA] hover:bg-[#FDE7DA]/80"
          >
            Payout
          </Button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="mt-6 grid grid-cols-1 gap-x-3 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Orders"
          loading={isDashboardLoading}
          value={dashboard?.totalOrders?.toLocaleString() ?? "0"}
          subtext="Order"
        />
        <StatCard
          title="Total Revenue"
          loading={isDashboardLoading}
          value={`₦${Number(
            dashboard?.totalRevenue?._sum?.total ?? "0",
          ).toLocaleString()}`}
          subtext="Revenue"
        />
        <StatCard
          title="Successful Orders"
          loading={isDashboardLoading}
          value={dashboard?.successfullOrder?.toLocaleString() ?? "0"}
          subtext="Successful"
        />
        <StatCard
          title="Pending Payout"
          loading={isDashboardLoading}
          value={`₦${Number(
            dashboard?.payment?.pendingPayout?.balance ?? "0",
          ).toLocaleString()}`}
          subtext="Payout"
        />
      </div>

      {/* Second row: Total Payouts + Bank Details */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <StatCard
          title="Total Payouts"
          loading={isDashboardLoading}
          value={`₦${Number(
            dashboard?.payment?.totalPayout ?? 0,
          ).toLocaleString()}`}
        />

        <div className="p-4 rounded-[12px] border-2 border-gray-100 bg-white">
          <div className="flex items-start justify-between">
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-500">
                Bank Details
              </h3>

              {isRiderLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3.5 w-44" />
                  <Skeleton className="h-3.5 w-48" />
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <p className="text-gray-800">
                    <span className="text-xs font-medium text-gray-500">
                      Bank Name: -
                    </span>{" "}
                    <span className="text-xs font-bold">
                      {rider?.bankName || rider?.selectBank || "—"}
                    </span>
                  </p>
                  <p className="text-gray-800">
                    <span className="text-xs font-medium text-gray-500">
                      Account Number: -
                    </span>{" "}
                    <span className="text-xs font-bold">
                      {rider?.accountNumber || "—"}
                    </span>
                  </p>
                  <p className="text-gray-800">
                    <span className="text-xs font-medium text-gray-500">
                      Account Name: -
                    </span>{" "}
                    <span className="text-xs font-bold">
                      {rider?.accountName || "—"}
                    </span>
                  </p>
                </div>
              )}
            </div>

            <Button
              variant="outline"
              onClick={() => handleCopy(rider?.accountNumber ?? "")}
              disabled={!rider?.accountNumber}
              className="px-2 py-1 h-auto gap-1 rounded-[4px] border-gray-200 text-primary hover:bg-primary/6 hover:text-primary"
            >
              <Copy className="size-3.5" />
              Copy
            </Button>
          </div>
        </div>
      </div>

      <h2 className="my-5 pl-4 text-base font-bold">Transaction History</h2>

      <div className="border rounded-[16px]">
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <div className="relative w-full md:max-w-[364px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40 shadow-sm"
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
              onClick={handleExport}
              className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
            >
              <Download className="size-4" />
              Export
            </Button>
          </div>
        </div>

        <DispatcherTransactionTable
          transactions={paginatedTransactions}
          isLoading={isDashboardLoading}
        />

        <div className="px-4 py-3">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
}
