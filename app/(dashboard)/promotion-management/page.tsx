"use client";

import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/vendor/Pagination";
import CouponTable from "@/components/vendor/promotion/CouponTable";
import PromosTable from "@/components/vendor/promotion/PromoTable";
import { useCoupons } from "@/lib/hooks/queries/useCoupons";
import { useActvePromoVendors } from "@/lib/hooks/queries/usePromo";
import { Coupon } from "@/lib/services/coupon.service";
import { VendorWithPromotions } from "@/lib/services/promo.service";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export type PromoAction = "view" | "create" | "generate" | "delete";
export type CouponAction = "edit" | "delete";

type Tab = "Promo" | "Coupons";

export default function PromotionManagementPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Promo");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentCpPage, setCurrentCpPage] = useState(1);
  const [currentPromoPage, setCurrentPromoPage] = useState(1);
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
  // currentPage,
  // 10,
  // searchQuery || undefined,
  // activeTab === "all" ? undefined : activeTab,
  const router = useRouter();
  const tableRef = useRef<HTMLDivElement>(null);

  const coupons = couponsData?.data ?? [];
  const promos = data?.data ?? [];
  const couponPagination = couponsData?.pagination;
  const couponTotalPages = couponPagination?.totalPages || 1;

  const promoPagination = data?.pagination;
  const promoTotalPages = promoPagination?.totalPages || 1;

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

  const handleCouponAction = (action: CouponAction, coupon?: Coupon) => {
    if (action === "edit") {
      router.push(
        `promotion-management/create-coupon?action=edit&couponId=${coupon?.id}`,
      );
    }

    if (action === "delete") return;
  };

  const handleRowClick = (vendorId: string) => {
    router.push(`/vendor-management/${vendorId}/promotion`);
  };

  const handlePageChange = (page: number) => {
    if (activeTab === "Coupons") setCurrentCpPage(page);
    if (activeTab === "Promo") setCurrentPromoPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* ── Top bar For DIspatch */}
      {/* <div className="flex items-center justify-end">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            className="p-2.5 h-auto gap-2.5 text-base font-medium leading-5 rounded-md border-2 border-gray-200"
          >
            Pending request
            <span className="inline-flex h-5 min-w-5 text-[10px] font-medium items-center justify-center rounded-full px-1.5 bg-gray-200 text-gray-600">
              {16}
            </span>
          </Button>
          <Button
            onClick={() =>
              router.push(`/promotion-management/${vendorId}/create-promo`)
            }
            size="sm"
            className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
          >
            Add Dispatcher Rider
          </Button>
        </div>
      </div> */}

      {/*  Stat cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Dispatchers"
          loading={isLoading}
          value={String(212)}
          subtext={"Dispatchers"}
          trend={`+${0}%`}
          color="text-green-500"
          footerLabel="Total Size"
        />
        <StatCard
          title="Active Dispatchers"
          loading={isLoading}
          value={String(156)}
          subtext={"Active"}
          trend={`+${0}%`}
          color="text-green-500"
          footerLabel="Joined this month"
        />
        <StatCard
          title="On Delivery"
          loading={isLoading}
          value={String(48)}
          subtext={"On Delivery"}
          trend={`+${0}`}
          color="text-green-500"
          footerLabel="Currently Running Delivery"
        />
        <StatCard
          title="Total Income"
          loading={isLoading}
          value={String(20)}
          subtext={"Currently employed and active"}
          trend={`+4%`}
          color="text-green-500"
          footerLabel="Total Size"
        />
      </div>

      {/* Tabs */}
      <div className="mt-5 flex justify-between">
        <div className="flex w-[296px] border-2 border-gray-100 rounded-[8px]">
          <Button
            onClick={() => setActiveTab("Promo")}
            className={`${activeTab === "Promo" ? " bg-primary/10 hover:bg-primary/10" : "bg-transparent text-black! hover:bg-gray-50"} flex-1 py-2.5 h-auto text-base font-medium text-primary leading-5.5 rounded-sm`}
          >
            Promo
          </Button>
          <Button
            onClick={() => setActiveTab("Coupons")}
            className={`${activeTab === "Coupons" ? " bg-primary/10 hover:bg-primary/10" : "bg-transparent text-black! hover:bg-gray-50"} flex-1 py-2.5 h-auto text-base font-medium text-primary leading-5.5 rounded-sm`}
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

          {/* Toolbar */}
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

        {/*Promos Table */}
        {activeTab === "Promo" && (
          <div
            className={
              isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
            }
          >
            <PromosTable
              vendors={promos}
              isLoading={isLoading}
              // deletingId={deletingId}
              isSuccess={isSuccess}
              isError={isError}
              onRetry={refetch}
              onAction={handleAction}
              onRowClick={handleRowClick}
            />

            {promoTotalPages > 1 && (
              <div className="px-4 py-3">
                <Pagination
                  currentPage={currentPromoPage}
                  totalPages={promoTotalPages}
                  onPageChange={setCurrentPromoPage}
                  isFetching={isFetching}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === "Coupons" && (
          <div
            className={
              isCpFetching && !isLoading ? "opacity-60 transition-opacity" : ""
            }
          >
            <CouponTable
              coupons={coupons}
              isLoading={isCouponsLoading}
              // deletingId={deletingId}
              isSuccess={isCouponsSuccess}
              isError={isCouponsError}
              onRetry={couponsRefetch}
              onAction={handleCouponAction}
              // onRowClick={handleRowClick}
            />

            {couponTotalPages > 1 && (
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
