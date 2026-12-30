"use client";

import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import CouponTable from "@/components/vendor/promotion/CouponTable";
import PromosTable from "@/components/vendor/promotion/PromoTable";
import { useCoupons } from "@/lib/hooks/queries/useCoupons";
import {
  useActvePromoVendors,
  usePromoStats,
} from "@/lib/hooks/queries/usePromo";
import { VendorWithPromotions } from "@/lib/services/promo.service";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import { formatDate3, formatISOTimeStr } from "@/lib/utils/formatTime";
import { Download, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Coupon } from "@/lib/services/coupon.service";

export type PromoAction = "view" | "create" | "generate" | "delete";

type Tab = "Promo" | "Coupons";

const PROMO_EXPORT_COLUMNS: ExportColumn<VendorWithPromotions>[] = [
  { header: "Business Name", accessor: (v) => v.businessName },
  { header: "Business Category", accessor: (v) => v.businessCategory },
  { header: "Business Email", accessor: (v) => v.businessEmail },
  { header: "Mobile Number", accessor: (v) => v.mobileNumber },
  { header: "Business Address", accessor: (v) => v.businessAddress },
  {
    header: "Promo Status",
    accessor: (v) => v.promotions?.[0]?.status ?? "—",
  },
  {
    header: "Promo Start Date",
    accessor: (v) => v.promotions?.[0]?.startDate ?? "",
  },
  {
    header: "Promo End Date",
    accessor: (v) => v.promotions?.[0]?.endDate ?? "",
  },
];

const COUPON_EXPORT_COLUMNS: ExportColumn<Coupon>[] = [
  { header: "Coupon Code", accessor: (c) => c.couponCode },
  {
    header: "Start Time",
    accessor: (c) => formatISOTimeStr(c.startTime ?? ""),
  },
  { header: "End Time", accessor: (c) => formatISOTimeStr(c.endTime ?? "") },
  { header: "Start Date", accessor: (c) => formatDate3(c.startDate) },
  { header: "End Date", accessor: (c) => formatDate3(c.endDate) },
  { header: "Discount (%)", accessor: (c) => c.discountPercent },
  { header: "Social", accessor: (c) => c.socialMedia ?? "" },
];

export default function PromotionManagementPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Promo");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentCpPage, setCurrentCpPage] = useState(1);
  const [currentPromoPage, setCurrentPromoPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery);

  const { data: stats, isLoading: isStatsLoading } = usePromoStats();

  const { data, isLoading, isError, isSuccess, refetch, isFetching } =
    useActvePromoVendors();

  const {
    data: couponsData,
    isLoading: isCouponsLoading,
    isError: isCouponsError,
    isSuccess: isCouponsSuccess,
    refetch: couponsRefetch,
    isFetching: isCpFetching,
  } = useCoupons(currentCpPage);

  const router = useRouter();
  const tableRef = useRef<HTMLDivElement>(null);

  const promos = data?.data ?? [];
  const coupons = couponsData?.data ?? [];

  const promoTotalPages = data?.pagination?.totalPages ?? 1;
  const couponTotalPages = couponsData?.pagination?.totalPages ?? 1;

  // Reset to page 1 when the debounced search changes
  useEffect(() => {
    setCurrentCpPage(1);
    setCurrentPromoPage(1);
  }, [debouncedSearch]);

  // Client-side search filtering (hooks don't take search params yet)
  const filteredPromos = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return promos;
    return promos.filter((v) =>
      [v.businessName, v.businessEmail, v.businessAddress, v.id]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [promos, debouncedSearch]);

  const filteredCoupons = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return coupons;
    return coupons.filter((c) =>
      [c.couponCode, c.socialMedia ?? "", c.id]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [coupons, debouncedSearch]);

  const handleAction = (action: PromoAction, vendor?: VendorWithPromotions) => {
    if (action === "view") {
      router.push(`/vendor-management/${vendor?.id}/promotion`);
    }
    if (action === "create") {
      if (!vendor?.id) return;
      router.push(
        `/vendor-management/${vendor.id}/promotion/create-promotion?zoneId=${vendor.zoneId}`,
      );
    }
  };

  const handleRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}/promotion`);
  };

  const handlePageChange = (page: number) => {
    if (activeTab === "Coupons") setCurrentCpPage(page);
    if (activeTab === "Promo") setCurrentPromoPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    if (activeTab === "Promo") {
      exportToExcel({
        data: filteredPromos,
        columns: PROMO_EXPORT_COLUMNS,
        filename: "promotions",
        sheetName: "Promotions",
      });
    } else {
      exportToExcel({
        data: filteredCoupons,
        columns: COUPON_EXPORT_COLUMNS,
        filename: "coupons",
        sheetName: "Coupons",
      });
    }
  };

  return (
    <div>
      {/* Stat cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Promotions"
          loading={isStatsLoading}
          value={String(stats?.total ?? 0)}
          subtext="Coupons"
          footerLabel="All Created Coupons"
        />
        <StatCard
          title="Active Coupons"
          loading={isStatsLoading}
          value={String(stats?.active ?? 0)}
          subtext="Coupons"
          footerLabel="Available Coupons"
        />
        <StatCard
          title="Total Uses"
          loading={isStatsLoading}
          value={String(stats?.totalUsageCount ?? 0)}
          subtext="Coupons"
          footerLabel="Customers used"
        />
        <StatCard
          title="Expired Promotions"
          loading={isStatsLoading}
          value={String(stats?.expired ?? 0)}
          subtext="Coupons"
          footerLabel="Expired Promotions"
        />
      </div>

      {/* Tabs */}
      <div className="mt-5 flex justify-between">
        <div className="flex w-[296px] border-2 border-gray-100 rounded-[8px]">
          <Button
            onClick={() => setActiveTab("Promo")}
            className={`${
              activeTab === "Promo"
                ? " bg-primary/10 hover:bg-primary/10"
                : "bg-transparent text-black! hover:bg-gray-50"
            } flex-1 py-2.5 h-auto text-base font-medium text-primary leading-5.5 rounded-sm`}
          >
            Promo
          </Button>
          <Button
            onClick={() => setActiveTab("Coupons")}
            className={`${
              activeTab === "Coupons"
                ? " bg-primary/10 hover:bg-primary/10"
                : "bg-transparent text-black! hover:bg-gray-50"
            } flex-1 py-2.5 h-auto text-base font-medium text-primary leading-5.5 rounded-sm`}
          >
            Coupons
          </Button>
        </div>

        {activeTab === "Coupons" && (
          <Button
            onClick={() => router.push(`/promotion-management/create-coupon`)}
            size="sm"
            className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
          >
            Create Coupon
          </Button>
        )}
      </div>

      {/* Search & Table */}
      <div ref={tableRef} className="mt-5 border rounded-[16px] scroll-mt-4">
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

        {/* Promos Table */}
        {activeTab === "Promo" && (
          <div
            className={
              isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
            }
          >
            <PromosTable
              vendors={filteredPromos}
              isLoading={isLoading}
              isSuccess={isSuccess}
              isError={isError}
              onRetry={refetch}
              onAction={handleAction}
              onRowClick={handleRowClick}
            />

            {isSuccess && promoTotalPages > 1 && (
              <div className="px-4 py-3">
                <Pagination
                  currentPage={currentPromoPage}
                  totalPages={promoTotalPages}
                  onPageChange={handlePageChange}
                  isFetching={isFetching}
                />
              </div>
            )}
          </div>
        )}

        {/* Coupons Table */}
        {activeTab === "Coupons" && (
          <div
            className={
              isCpFetching && !isCouponsLoading
                ? "opacity-60 transition-opacity"
                : ""
            }
          >
            <CouponTable
              coupons={filteredCoupons}
              isLoading={isCouponsLoading}
              isSuccess={isCouponsSuccess}
              isError={isCouponsError}
              onRetry={couponsRefetch}
            />

            {isCouponsSuccess && couponTotalPages > 1 && (
              <div className="px-4 py-3">
                <Pagination
                  currentPage={currentCpPage}
                  totalPages={couponTotalPages}
                  onPageChange={handlePageChange}
                  isFetching={isCpFetching}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
