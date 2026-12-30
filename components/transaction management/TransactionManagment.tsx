"use client";

import { Download, Search } from "lucide-react";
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
import MenuTabs, { MenuTab } from "../vendor/menu/MenuTabs";
import StatCard from "../dashboard/StatCard";
import { useEffect, useRef, useState } from "react";
import {
  DiscountsSpent,
  FreeDeliveryExpenses,
  OrdersGenerated,
  ServiceCharges,
  TransactionFilter,
  TransactionStatusFilter,
} from "@/lib/services/transaction.service";
import {
  useAllTransactions,
  useTransactionStats,
} from "@/lib/hooks/queries/useTransactions";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";

const txFilters: { label: string; value: TransactionFilter }[] = [
  { label: "Orders generated", value: "orders_generated" },
  { label: "Discounts spent", value: "discounts_spent" },
  { label: "Service charges", value: "service_charges" },
  { label: "Free delivery expenses", value: "free_delivery_expenses" },
];

type TxStatusTab = "all" | "completed" | "cancelled";

const STATUS_MAP: Record<TxStatusTab, TransactionStatusFilter> = {
  all: "ALL",
  completed: "COMPLETED",
  cancelled: "CANCELLED",
};

const TAB_LABELS: Record<TxStatusTab, string> = {
  all: "All",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const formatStatusLabel = (status: string) => {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

const getExportConfig = (
  type: TransactionFilter,
): {
  filename: string;
  sheetName: string;
  columns: ExportColumn<any>[];
} => {
  switch (type) {
    case "orders_generated":
      return {
        filename: "orders-generated",
        sheetName: "Orders Generated",
        columns: [
          {
            header: "Order Number",
            accessor: (r: OrdersGenerated) => r.orderNumber,
          },
          { header: "Vendor", accessor: (r: OrdersGenerated) => r.vendorName },
          {
            header: "Customer",
            accessor: (r: OrdersGenerated) => r.customerName,
          },
          { header: "Items", accessor: (r: OrdersGenerated) => r.totalItems },
          {
            header: "Order Value",
            accessor: (r: OrdersGenerated) => Number(r.totalOrderValue),
          },
          {
            header: "Status",
            accessor: (r: OrdersGenerated) => formatStatusLabel(r.status),
          },
          {
            header: "Created At",
            accessor: (r: OrdersGenerated) => r.createdAt,
          },
        ],
      };
    case "service_charges":
      return {
        filename: "service-charges",
        sheetName: "Service Charges",
        columns: [
          {
            header: "Order Number",
            accessor: (r: ServiceCharges) => r.orderNumber,
          },
          { header: "Vendor", accessor: (r: ServiceCharges) => r.vendorName },
          { header: "Customer", accessor: (r: ServiceCharges) => r.userName },
          {
            header: "Subtotal",
            accessor: (r: ServiceCharges) => Number(r.subtotal),
          },
          {
            header: "Service Fee",
            accessor: (r: ServiceCharges) => Number(r.serviceFee),
          },
          {
            header: "Created At",
            accessor: (r: ServiceCharges) => r.createdAt,
          },
        ],
      };
    case "discounts_spent":
      return {
        filename: "discounts-spent",
        sheetName: "Discounts Spent",
        columns: [
          {
            header: "Order Number",
            accessor: (r: DiscountsSpent) => r.orderNumber,
          },
          { header: "Vendor", accessor: (r: DiscountsSpent) => r.vendorName },
          {
            header: "Subtotal",
            accessor: (r: DiscountsSpent) => Number(r.subtotal),
          },
          {
            header: "Discount",
            accessor: (r: DiscountsSpent) => Number(r.discountTotal),
          },
          {
            header: "Created At",
            accessor: (r: DiscountsSpent) => r.createdAt,
          },
        ],
      };
    case "free_delivery_expenses":
      return {
        filename: "free-delivery-expenses",
        sheetName: "Free Delivery",
        columns: [
          {
            header: "Order Number",
            accessor: (r: FreeDeliveryExpenses) => r.orderNumber,
          },
          {
            header: "Vendor",
            accessor: (r: FreeDeliveryExpenses) => r.vendorName,
          },
          {
            header: "Zone",
            accessor: (r: FreeDeliveryExpenses) => r.deliveryZone?.city ?? "",
          },
          {
            header: "Subtotal",
            accessor: (r: FreeDeliveryExpenses) => Number(r.orderSubtotal),
          },
          {
            header: "Delivery Fee Waived",
            accessor: (r: FreeDeliveryExpenses) => Number(r.deliveryFeeWaived),
          },
          {
            header: "Created At",
            accessor: (r: FreeDeliveryExpenses) => r.createdAt,
          },
        ],
      };
    case "vendor_payouts":
      return {
        filename: "vendor-payouts",
        sheetName: "Vendor Payouts",
        columns: [],
      };
  }
};

const TransactionManagment = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<TxStatusTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [txType, setTxType] = useState<TransactionFilter>("orders_generated");
  const debouncedSearch = useDebounce(searchQuery);

  const tableRef = useRef<HTMLDivElement>(null);

  const { data: stats, isLoading: isStatsLoading } = useTransactionStats();

  // Build query params once; each hook cache-keys on status
  const buildQuery = (status: TransactionStatusFilter | undefined) => ({
    type: txType,
    page: currentPage,
    limit: 10,
    search: debouncedSearch || undefined,
    status,
  });

  const allQuery = useAllTransactions(buildQuery(STATUS_MAP.all));
  const completedQuery = useAllTransactions(buildQuery(STATUS_MAP.completed));
  const cancelledQuery = useAllTransactions(buildQuery(STATUS_MAP.cancelled));

  const activeQuery =
    activeTab === "all"
      ? allQuery
      : activeTab === "completed"
        ? completedQuery
        : cancelledQuery;

  const { data, isLoading, isSuccess, isError, refetch, isFetching } =
    activeQuery;

  const txData = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

  // Reset to page 1 whenever the filter scope changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, activeTab, txType]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const statusTabs: MenuTab[] = [
    {
      id: "all",
      name: TAB_LABELS.all,
      count: allQuery.data?.meta?.total,
    },
    {
      id: "completed",
      name: TAB_LABELS.completed,
      count: completedQuery.data?.meta?.total,
    },
    {
      id: "cancelled",
      name: TAB_LABELS.cancelled,
      count: cancelledQuery.data?.meta?.total,
    },
  ];

  const handleExport = () => {
    const config = getExportConfig(txType);
    if (!config.columns.length) return;

    exportToExcel({
      data: txData,
      columns: config.columns,
      filename: `${config.filename}-${activeTab}`,
      sheetName: config.sheetName,
    });
  };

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

      {/* Status tabs — only for orders_generated */}
      {txType === "orders_generated" && (
        <div className="mb-4 flex justify-between gap-4">
          <MenuTabs
            tabs={statusTabs}
            onChange={(tabId) => setActiveTab(tabId as TxStatusTab)}
            activeTab={activeTab}
          />
        </div>
      )}

      {/* Toolbar */}
      <div ref={tableRef} className="border rounded-[16px] scroll-mt-4">
        <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
          <Select
            value={txType}
            onValueChange={(v) => setTxType(v as TransactionFilter)}
          >
            <SelectTrigger className="w-full max-w-48 border-0">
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

          <div className="flex items-center gap-3">
            <div className="relative w-full min-w-[220px] md:max-w-91">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
              <input
                type="text"
                placeholder="Search by name, email or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 h-8 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
              />
            </div>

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

        {/* Table */}
        <div
          className={
            isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
          }
        >
          {txType === "orders_generated" && (
            <OrdersGeneratedTable
              data={txData as OrdersGenerated[]}
              activeTab={activeTab}
              isLoading={isLoading}
              isSuccess={isSuccess}
              isError={isError}
              onRetry={refetch}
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
