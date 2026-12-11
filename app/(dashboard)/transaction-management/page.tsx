"use client";

import StatCard from "@/components/dashboard/StatCard";
import DiscountsSpentTable from "@/components/transaction management/DiscountsSpentTable";
import FreeDeliveryExpTable from "@/components/transaction management/FreeDeliveryExpTable";
import OrdersGeneratedTable from "@/components/transaction management/OrdersGeneratedTable";
import ServiceChargeTable from "@/components/transaction management/ServiceChargeTable";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MenuTabs from "@/components/vendor/menu/MenuTabs";
import Pagination from "@/components/vendor/Pagination";
import {
  useAllTransactions,
  useTransactionStats,
} from "@/lib/hooks/queries/useTransactions";
import {
  DiscountsSpent,
  FreeDeliveryExpenses,
  OrdersGenerated,
  OrderStatus,
  ServiceCharges,
  TransactionFilter,
} from "@/lib/services/transaction.service";
import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const tabs = [
  { id: "analytic", label: "Analytic" },
  { id: "transaction-management", label: "Transaction Management" },
  { id: "vendor-discounts", label: "Vendor Discounts" },
] as const;

type Tab = (typeof tabs)[number];

const menuTabs = [
  { id: "all", name: "All", count: 16 },
  { id: "completed", name: "Completed", count: 16 },
  { id: "Cancelled", name: "Cancelled", count: 0 },
];

const txFilters: { label: string; value: TransactionFilter }[] = [
  { label: "Orders generated", value: "orders_generated" },
  { label: "Discounts spent", value: "discounts_spent" },
  { label: "Service charges", value: "service_charges" },
  //   { label: "Vendor Payouts", value: "vendor_payouts" },
  { label: "Free delivery expenses", value: "free_delivery_expenses" },
];

// 1. Define all possible statuses in an array so we can map over them
const ORDER_STATUSES: OrderStatus[] = [
  "NEW",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "ASSIGN_TO_RIDER",
  "RIDER_ACCEPTED",
  "PICKUP_ORDER",
  "RIDER_OUTSIDE",
  "PICKUP",
  "DELIVERED",
  "CANCELLED",
];

// Helper to make the enums look nice (e.g., "PICKUP_ORDER" -> "Pickup Order")
export const formatStatusLabel = (status: string) => {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

type StatusFilter = "all" | OrderStatus;

export default function TransactionManagementPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeView, setActiveView] = useState<Tab["id"]>(
    "transaction-management",
  );
  const [activeTab, setActiveTab] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [txType, setTxType] = useState<TransactionFilter>("orders_generated");
  const { data: stats, isLoading: isStatsLoading } = useTransactionStats();
  const { data, isLoading, isSuccess, isError, refetch } = useAllTransactions(
    txType,
    currentPage,
  );

  const tableRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const txData = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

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

  // 2. Calculate the filtered data
  const filteredTxData = txData.filter((order) => {
    if (txType !== "orders_generated") return true;
    if (activeTab === "all") return true;
    return order.status === activeTab;
  });

  // 3. Generate the dynamic tabs with counts based on the CURRENT PAGE data
  // (Note: If you want global counts across all pages, your backend needs to provide them)
  const dynamicMenuTabs = [
    { id: "all", name: "All", count: txData.length },
    ...ORDER_STATUSES.map((status) => ({
      id: status,
      name: formatStatusLabel(status),
      // Count how many orders on this page have this status
      count: txData.filter((order) => order.status === status).length,
    })),
  ];

  return (
    <div>
      <div className="flex w-full border-b border-gray-200">
        <div role="tablist" aria-label="Page sections" className="flex gap-8">
          {tabs.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveView(tab.id)}
                className={`relative pb-3 text-lg font-medium transition-colors ${
                  isActive
                    ? "text-orange-500"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="active-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-orange-500"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeView === "transaction-management" && (
        <div className="mt-5.5">
          {/* Stat cards mapped to dynamic data */}
          <div className="mb-10 grid md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <StatCard
              title="Total orders generated"
              loading={isStatsLoading}
              value={String(stats?.totalOrder ?? 0)}
              footerLabel={`${stats?.totalOrderCompleted.toLocaleString() ?? "0"} completed - ${stats?.totalOrderCancelled.toLocaleString() ?? "0"} cancelled`}
              color="text-green-500"
            />
            <StatCard
              title="Total vendor payouts"
              loading={isStatsLoading}
              value={`₦${Number(stats?.totalVendorPayout ?? "0").toLocaleString()}`}
              footerLabel={`₦${stats?.totalVendorPendingPayout.toLocaleString() ?? "0"} still pending`}
              color="text-green-500"
            />
            <StatCard
              title="Total services charges"
              loading={isStatsLoading}
              value={`₦${Number(stats?.totalServiceCharge ?? "0").toLocaleString()}`}
              footerLabel={`Collected on ${stats?.totalServiceChargesCollected.toLocaleString() ?? "0"} completed`}
              color="text-green-500"
            />
            <StatCard
              title="Total discounts spent"
              loading={isStatsLoading}
              value={`₦${Number(stats?.totalDiscountSpent ?? "0").toLocaleString()}`}
              footerLabel={`Applied to ${stats?.totalAppliedDiscount.toLocaleString() ?? "0"} completed order`}
              color="text-green-500"
            />
            <StatCard
              title="Total free delivery expenses"
              loading={isStatsLoading}
              value={`₦${Number(stats?.totalFreeDelivery ?? "0").toLocaleString()}`}
              footerLabel={`Across ${stats?.totalFreeDeliveryAcrossOrders.toLocaleString() ?? "0"} completed orders`}
              color="text-green-500"
            />
          </div>

          {txType === "orders_generated" && (
            <div className="mb-4 flex justify-between gap-4">
              <MenuTabs
                tabs={dynamicMenuTabs}
                onChange={(tabId) => {
                  setActiveTab(tabId as StatusFilter);
                }}
                activeTab={activeTab}
              />

              {/* <Button
            onClick={() => setOpen(true)}
            className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
          >
            Create Push Notification
          </Button> */}
            </div>
          )}

          {/* Toolbar */}
          <div ref={tableRef} className="border rounded-[16px] scroll-mt-4">
            <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
              <div className="max-md:flex justify-between">
                <Select
                  value={txType ?? undefined}
                  onValueChange={(v) => {
                    setTxType(v as TransactionFilter);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-full max-w-48 border-0 ">
                    <SelectValue placeholder="Select transaction type">
                      {txFilters.find((item) => item.value === txType)?.label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {txFilters.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="md:hidden flex gap-2">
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

              <div className="flex gap-5">
                {/* search bar */}
                <div className="relative w-full min-w-[298px]! md:max-w-91">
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
                    className="w-full pl-11 pr-4 h-8 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
                  />
                </div>
                <div className="max-md:hidden flex gap-2">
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
            </div>

            {/* Table */}
            <div>
              {txType === "orders_generated" && (
                <OrdersGeneratedTable
                  data={filteredTxData as OrdersGenerated[]} // Pass the filtered data here!
                  isLoading={isLoading}
                  isSuccess={isSuccess}
                  isError={isError}
                  onRetry={refetch}
                  activeTab={activeTab}
                />
              )}

              {txType === "service_charges" && (
                <ServiceChargeTable
                  data={txData as ServiceCharges[]} // Pass the filtered data here!
                  isLoading={isLoading}
                  isSuccess={isSuccess}
                  isError={isError}
                  onRetry={refetch}
                />
              )}

              {txType === "discounts_spent" && (
                <DiscountsSpentTable
                  data={txData as DiscountsSpent[]} // Pass the filtered data here!
                  isLoading={isLoading}
                  isSuccess={isSuccess}
                  isError={isError}
                  onRetry={refetch}
                />
              )}

              {txType === "free_delivery_expenses" && (
                <FreeDeliveryExpTable
                  data={txData as FreeDeliveryExpenses[]} // Pass the filtered data here!
                  isLoading={isLoading}
                  isSuccess={isSuccess}
                  isError={isError}
                  onRetry={refetch}
                />
              )}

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
      )}
    </div>
  );
}
