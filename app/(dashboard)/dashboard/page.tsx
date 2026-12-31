"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";

import StatCard from "@/components/dashboard/StatCard";
import DashboardAcquisitionTrend from "@/components/dashboard/DashboardAcquisitionTrend";
import DashboardOrderValue from "@/components/dashboard/DashboardOrderValue";
import PendingVendorsTable from "@/components/vendor/requests/PendingVendorsTable";

import { useDashboard } from "@/lib/hooks/queries/useDashboard";
import { usePendingVendors } from "@/lib/hooks/queries/useVendor";
import {
  useApproveVendor,
  useRejectVendor,
} from "@/lib/hooks/mutations/useMutateVendor";
import { useDebounce } from "@/lib/hooks/useDebounce";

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

const normalizeTrend = (
  trend?: string,
  change?: number,
): "UP" | "DOWN" | "NEUTRAL" => {
  const t = trend?.toUpperCase();
  if (t === "UP") return "UP";
  if (t === "DOWN") return "DOWN";
  if (change !== undefined && change !== null) {
    if (change > 0) return "UP";
    if (change < 0) return "DOWN";
  }
  return "NEUTRAL";
};

const formatTrendValue = (
  direction: "UP" | "DOWN" | "NEUTRAL",
  value: number | undefined,
  unit = "",
): string => {
  if (direction === "NEUTRAL" || value == null) {
    return `0${unit}`;
  }
  const abs = Math.abs(value);
  const sign = direction === "UP" ? "+" : "-";
  return `${sign}${abs}${unit}`;
};

const formatCompactCurrency = (amount: number, currency = "NGN"): string => {
  const symbol =
    currency === "NGN" ? "₦" : currency === "USD" ? "$" : `${currency} `;
  if (amount >= 1_000_000) {
    return `${symbol}${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (amount >= 1_000) {
    return `${symbol}${(amount / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `${symbol}${amount.toLocaleString()}`;
};

const QUICK_LINKS = [
  { label: "View Riders", href: "/dispatcher-management" },
  { label: "View Orders", href: "/order-management" },
  { label: "Add New Vendor", href: "/vendor-management/add-vendor" },
];

const PENDING_LIMIT = 10;

export default function DashboardPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVendorId, setActiveVendorId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(searchQuery);

  const { data: dashboard, isLoading: isDashboardLoading } = useDashboard();

  const {
    data: pendingData,
    isLoading: isPendingLoading,
    isSuccess: isPendingSuccess,
    isError: isPendingError,
    refetch: refetchPending,
  } = usePendingVendors(1, PENDING_LIMIT, debouncedSearch);

  const { mutate: approveVendor, isPending: isApproving } = useApproveVendor();
  const { mutate: rejectVendor, isPending: isRejecting } = useRejectVendor();

  const stats = dashboard?.stats;
  const pendingVendors = pendingData?.data ?? [];
  const pendingTotal = pendingData?.pagination?.total ?? 0;

  const handlePendingAction = (
    action: "Approve" | "Reject",
    vendorId: string,
  ) => {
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

  const vendorsTrend = normalizeTrend(
    stats?.totalVendors?.trend,
    stats?.totalVendors?.change,
  );
  const ridersTrend = normalizeTrend(
    stats?.totalRiders?.trend,
    stats?.totalRiders?.change,
  );
  const pendingTrend = normalizeTrend(
    undefined,
    stats?.pendingApprovals?.change,
  );
  const incomeTrend = normalizeTrend(
    stats?.totalIncome?.trend,
    stats?.totalIncome?.change,
  );

  const pendingChange = stats?.pendingApprovals?.change;

  return (
    <div className="space-y-6 font-satoshi p-4 bg-white min-h-screen">
      {/* 1. STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Vendors"
          loading={isDashboardLoading}
          value={String(stats?.totalVendors?.count ?? 0)}
          subtext={stats?.totalVendors?.label ?? ""}
          trend={formatTrendValue(
            vendorsTrend,
            stats?.totalVendors?.change,
            "%",
          )}
          trendIcon={TREND_ICONS[vendorsTrend]}
          color={TREND_COLORS[vendorsTrend]}
        />
        <StatCard
          title="Total Riders"
          loading={isDashboardLoading}
          value={String(stats?.totalRiders?.count ?? 0)}
          subtext={stats?.totalRiders?.label ?? ""}
          trend={formatTrendValue(ridersTrend, stats?.totalRiders?.change, "%")}
          trendIcon={TREND_ICONS[ridersTrend]}
          color={TREND_COLORS[ridersTrend]}
        />
        <StatCard
          title="Pending Approvals"
          loading={isDashboardLoading}
          value={String(stats?.pendingApprovals?.count ?? 0)}
          subtext={stats?.pendingApprovals?.label ?? ""}
          // footerLabel={stats?.pendingApprovals?.breakdown}
          trend={
            pendingChange !== undefined
              ? formatTrendValue(pendingTrend, pendingChange)
              : undefined
          }
          trendIcon={
            pendingChange !== undefined ? TREND_ICONS[pendingTrend] : undefined
          }
          color={
            pendingChange !== undefined ? TREND_COLORS[pendingTrend] : undefined
          }
        />
        <StatCard
          title="Total Income"
          loading={isDashboardLoading}
          value={formatCompactCurrency(
            stats?.totalIncome?.amount ?? 0,
            stats?.totalIncome?.currency,
          )}
          subtext={stats?.totalIncome?.label ?? ""}
          // footerLabel={stats?.totalIncome?.repaymentLabel}
          trend={formatTrendValue(incomeTrend, stats?.totalIncome?.change, "%")}
          trendIcon={TREND_ICONS[incomeTrend]}
          color={TREND_COLORS[incomeTrend]}
        />
      </div>

      {/* 2. QUICK LINKS */}
      <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm">
        <h3 className="text-[#000000] font-medium mb-4">Quick Links</h3>
        <div className="flex flex-wrap gap-3">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2.5 text-[12px] font-medium bg-white border border-gray-100 rounded-[12px] text-[#4D4D4D] shadow-sm hover:bg-gray-50 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* 3. CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
        <DashboardAcquisitionTrend />
        <DashboardOrderValue />
      </div>

      {/* 4. PENDING APPROVALS (pending vendors) */}
      <div className="bg-white rounded-[24px] border border-gray-100 overflow-hidden shadow-sm">
        <div className="p-6 pb-4 flex justify-between items-center">
          <h3 className="font-bold text-[#00302E] text-[18px]">
            Pending Approvals{" "}
            <span className="text-gray-400 font-normal ml-1">
              ({isPendingLoading ? "…" : pendingTotal.toLocaleString()})
            </span>
          </h3>
          <Link
            href="/vendor-management/requests"
            className="text-[#3B82F6] text-sm font-medium hover:underline"
          >
            View All
          </Link>
        </div>

        <div className="px-6 pb-4">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm text-black placeholder-gray-400 outline-none focus:ring-1 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <PendingVendorsTable
            vendors={pendingVendors}
            activeId={activeVendorId}
            isLoading={isPendingLoading}
            isSuccess={isPendingSuccess}
            isError={isPendingError}
            isActions={{ isApproving, isRejecting }}
            onRetry={refetchPending}
            onAction={handlePendingAction}
            onRowClick={(vendorId) =>
              router.push(`/vendor-management/${vendorId}`)
            }
          />
        </div>
      </div>
    </div>
  );
}
