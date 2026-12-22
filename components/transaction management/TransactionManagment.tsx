import { Download, Search, SlidersHorizontal, SortDesc } from "lucide-react";
import { Button } from "../ui/button";
import Pagination from "../vendor/Pagination";
import DiscountsSpentTable from "./DiscountsSpentTable";
import FreeDeliveryExpTable from "./FreeDeliveryExpTable";
import OrdersGeneratedTable from "./OrdersGeneratedTable";
import ServiceChargeTable from "./ServiceChargeTable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import MenuTabs from "../vendor/menu/MenuTabs";
import StatCard from "../dashboard/StatCard";
import { useRef, useState } from "react";
import {
  DiscountsSpent,
  FreeDeliveryExpenses,
  OrdersGenerated,
  ServiceCharges,
  TransactionFilter,
} from "@/lib/services/transaction.service";
import {
  useAllTransactions,
  useTransactionStats,
} from "@/lib/hooks/queries/useTransactions";
import { OrderStatus } from "@/lib/services/order.service";

const txFilters: { label: string; value: TransactionFilter }[] = [
  { label: "Orders generated", value: "orders_generated" },
  { label: "Discounts spent", value: "discounts_spent" },
  { label: "Service charges", value: "service_charges" },
  //   { label: "Vendor Payouts", value: "vendor_payouts" },
  { label: "Free delivery expenses", value: "free_delivery_expenses" },
];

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

type StatusFilter = "all" | OrderStatus;

export const formatStatusLabel = (status: string) => {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

const TransactionManagment = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [txType, setTxType] = useState<TransactionFilter>("orders_generated");
  const { data: stats, isLoading: isStatsLoading } = useTransactionStats();
  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    useAllTransactions(txType, currentPage);

  const tableRef = useRef<HTMLDivElement>(null);

  const txData = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

  // Scroll only when the user explicitly changes page via Pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Filtered data for orders_generated status tabs
  const filteredTxData = txData.filter((order) => {
    if (txType !== "orders_generated") return true;
    if (activeTab === "all") return true;
    return order.status === activeTab;
  });

  const dynamicMenuTabs = [
    { id: "all", name: "All", count: txData.length },
    ...ORDER_STATUSES.map((status) => ({
      id: status,
      name: formatStatusLabel(status),
      count: txData.filter((order) => order.status === status).length,
    })),
  ];

  return (
    <div className="mt-5.5">
      {/* Stat cards */}
      <div className="mb-10 grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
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
              setCurrentPage(1); // Reset page when status filter changes
            }}
            activeTab={activeTab}
          />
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
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          {txType === "orders_generated" && (
            <OrdersGeneratedTable
              data={filteredTxData as OrdersGenerated[]}
              isLoading={isLoading}
              isSuccess={isSuccess}
              isError={isError}
              onRetry={refetch}
              activeTab={activeTab}
            />
          )}

          {txType === "service_charges" && (
            <ServiceChargeTable
              data={txData as ServiceCharges[]}
              isLoading={isLoading}
              isSuccess={isSuccess}
              isError={isError}
              onRetry={refetch}
            />
          )}

          {txType === "discounts_spent" && (
            <DiscountsSpentTable
              data={txData as DiscountsSpent[]}
              isLoading={isLoading}
              isSuccess={isSuccess}
              isError={isError}
              onRetry={refetch}
            />
          )}

          {txType === "free_delivery_expenses" && (
            <FreeDeliveryExpTable
              data={txData as FreeDeliveryExpenses[]}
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
                isFetching={isFetching}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionManagment;
