"use client";

import StatCard from "@/components/dashboard/StatCard";
import OrdersGeneratedTable from "@/components/transaction management/OrdersGeneratedTable";
import { Button } from "@/components/ui/button";
import MenuTabs from "@/components/vendor/menu/MenuTabs";
import Pagination from "@/components/vendor/Pagination";
import { useTransactionStats } from "@/lib/hooks/queries/useTransactions";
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

// 1. Define a safe list of Tailwind colors (must be full strings so Tailwind doesn't purge them)
const VENDOR_COLORS = [
  "bg-pink-100 text-pink-700",
  "bg-blue-100 text-blue-700",
  "bg-orange-100 text-orange-700",
  "bg-green-100 text-green-700",
  "bg-purple-100 text-purple-700",
  "bg-yellow-100 text-yellow-700",
  "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700",
];

// 2. Create a hashing function
export function getVendorColor(vendorName: string) {
  let hash = 0;
  for (let i = 0; i < vendorName.length; i++) {
    // Simple string hash
    hash = vendorName.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Use modulo to get a consistent index from the array
  const index = Math.abs(hash) % VENDOR_COLORS.length;
  return VENDOR_COLORS[index];
}

export interface TransactionData {
  id: string;
  vendor: string;
  deliveryZone: string; // For Free Delivery Expenses
  orderSubtotal: string;
  deliveryFeeWaived: string; // For Free Delivery Expenses
  promotion: string; // For Discounts Spent
  discount: string; // For Discounts Spent
  customer: string; // For Service Charges & Orders Generated
  serviceCharge: string; // For Service Charges
  items: number; // For Orders Generated
  orderValue: string; // For Orders Generated
  status: "Completed" | "Cancelled" | "NEW" | "ACCEPTED" | "PICKUP"; // For Orders Generated
  date: string;
  time: string;
}

export const mockTransactions: TransactionData[] = [
  {
    id: "000122",
    vendor: "Chicken republic",
    deliveryZone: "Ikeja",
    orderSubtotal: "₦18,200",
    deliveryFeeWaived: "₦600",
    promotion: "Lunch combo deal",
    discount: "₦600",
    customer: "Amara K.",
    serviceCharge: "₦600",
    items: 1,
    orderValue: "₦2,600",
    status: "NEW",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "KFC",
    deliveryZone: "Agege",
    orderSubtotal: "₦6,700",
    deliveryFeeWaived: "₦270",
    promotion: "Lunch combo deal",
    discount: "₦270",
    customer: "Order Payment",
    serviceCharge: "₦270",
    items: 10,
    orderValue: "₦20,000",
    status: "ACCEPTED",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "Burger King",
    deliveryZone: "Alimosho",
    orderSubtotal: "₦10,900",
    deliveryFeeWaived: "₦440",
    promotion: "Lunch combo deal",
    discount: "₦440",
    customer: "Order Payment",
    serviceCharge: "₦440",
    items: 5,
    orderValue: "₦20,000",
    status: "PICKUP",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "Domino's Pizza",
    deliveryZone: "Egbeda",
    orderSubtotal: "₦1,900",
    deliveryFeeWaived: "₦100",
    promotion: "Lunch combo deal",
    discount: "₦100",
    customer: "Order Payment",
    serviceCharge: "₦100",
    items: 8,
    orderValue: "₦20,000",
    status: "Cancelled",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "Coldstone",
    deliveryZone: "Ikotun",
    orderSubtotal: "₦3,100",
    deliveryFeeWaived: "₦120",
    promotion: "Lunch combo deal",
    discount: "₦120",
    customer: "Payout",
    serviceCharge: "₦120",
    items: 12,
    orderValue: "₦20,000",
    status: "Completed",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "TXN-C-001",
    vendor: "Pinkberry",
    deliveryZone: "Shasha",
    orderSubtotal: "₦1,200",
    deliveryFeeWaived: "₦100",
    promotion: "Lunch combo deal",
    discount: "₦100",
    customer: "Order Payment",
    serviceCharge: "₦100",
    items: 18,
    orderValue: "₦20,000",
    status: "Cancelled",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "The Place",
    deliveryZone: "Ipaja",
    orderSubtotal: "₦5,900",
    deliveryFeeWaived: "₦240",
    promotion: "Lunch combo deal",
    discount: "₦240",
    customer: "Order Payment",
    serviceCharge: "₦240",
    items: 20,
    orderValue: "₦20,000",
    status: "Completed",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "Tantalizers",
    deliveryZone: "Igando",
    orderSubtotal: "₦9,400",
    deliveryFeeWaived: "₦380",
    promotion: "Lunch combo deal",
    discount: "₦380",
    customer: "Order Payment",
    serviceCharge: "₦380",
    items: 12,
    orderValue: "₦20,000",
    status: "Completed",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "Mamas hub",
    deliveryZone: "Oshodi",
    orderSubtotal: "₦9,400",
    deliveryFeeWaived: "₦380",
    promotion: "Lunch combo deal",
    discount: "₦380",
    customer: "Payout",
    serviceCharge: "₦380",
    items: 8,
    orderValue: "₦20,000",
    status: "Cancelled",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "Esty's place",
    deliveryZone: "Ayobo",
    orderSubtotal: "₦5,900",
    deliveryFeeWaived: "₦380",
    promotion: "Lunch combo deal",
    discount: "₦380",
    customer: "Order Payment",
    serviceCharge: "₦380",
    items: 4,
    orderValue: "₦20,000",
    status: "Completed",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
  {
    id: "000122",
    vendor: "Kemi's place",
    deliveryZone: "Lekki",
    orderSubtotal: "₦10,900",
    deliveryFeeWaived: "₦380",
    promotion: "Lunch combo deal",
    discount: "₦380",
    customer: "Order Payment",
    serviceCharge: "₦380",
    items: 8,
    orderValue: "₦20,000",
    status: "Completed",
    date: "19 Feb 2026",
    time: "09:44 PM",
  },
];

export default function TransactionManagementPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeView, setActiveView] = useState<Tab["id"]>(
    "transaction-management",
  );
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { data: stats, isLoading: isStatsLoading } = useTransactionStats();

  const tableRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const isLoading = false;
  const isSuccess = true;
  const isError = false;

  const totalPages = 5;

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
          <div className="grid md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <StatCard
              title="Total orders generated"
              loading={isStatsLoading}
              value={String(stats?.totalOrder)}
              color="text-green-500"
            />
            <StatCard
              title="Total vendor payouts"
              loading={isStatsLoading}
              value={`₦${stats?.totalVendorPayout.toLocaleString()}`}
              color="text-green-500"
            />
            <StatCard
              title="Total services charges"
              loading={isStatsLoading}
              value={`₦${Number(stats?.totalServiceCharge).toLocaleString() ?? "0"}`}
              color="text-green-500"
            />
            <StatCard
              title="Total discounts spent"
              loading={isStatsLoading}
              value={`₦${Number(stats?.totalDiscountSpent).toLocaleString()}`}
              color="text-green-500"
            />
            <StatCard
              title="Total free delivery expenses"
              loading={isStatsLoading}
              value={`₦${Number(stats?.totalFreeDelivery).toLocaleString()}`}
              color="text-green-500"
            />
          </div>

          <div className="mt-10 mb-4 flex justify-between gap-4">
            <MenuTabs
              tabs={menuTabs}
              onChange={(tabId) => {
                setActiveTab(tabId);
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

          {/* Toolbar */}
          <div ref={tableRef} className="border rounded-[16px] scroll-mt-4">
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
              <OrdersGeneratedTable
                ordersGen={mockTransactions} // Pass the filtered data here!
                isLoading={isLoading}
                isSuccess={isSuccess}
                isError={isError}
                // onRetry={refetch}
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
      )}
    </div>
  );
}
