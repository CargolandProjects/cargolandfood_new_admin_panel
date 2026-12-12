"use client";

import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { MenuAction } from "../vendor/menu/VendorMenuPageContent";

import { formatDate3, formatTime3 } from "@/lib/utils/formatTime";
import TableError from "../vendor/VendorTableError";
import PushNotifTableSkeleton from "@/components/push notifications/PushNotifTableSkeleton";
import { getVendorColor } from "@/lib/utils";
import { ActivePromoVendor } from "@/lib/services/transaction.service";
import { useTogglePromoStatus } from "@/lib/hooks/mutations/useMutatePromo";
import { PromotionStatus } from "@/lib/services/promo.service";
import { Switch } from "../ui/switch";
import { Skeleton } from "../ui/skeleton";

interface MenuTableProps {
  data: ActivePromoVendor[];
  queryData?: {
    currentPage?: number;
    limit?: number;
    searchQuery?: string;
  };
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onRowClick?: (vendorId: string) => void;
  onAction?: (action: MenuAction, id: string) => void;
}

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-top">
          {/* 1. Checkbox */}
          <TableCell className="pl-6 pt-5">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>

          {/* 2. Business Name (Pill shape) */}
          <TableCell className="py-4">
            <Skeleton className="h-6 w-24 rounded-[4px]" />
          </TableCell>

          {/* 3. Business Category */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-20 rounded-md" />
          </TableCell>

          {/* 4. Business Address */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-40 rounded-md" />
          </TableCell>

          {/* 5. Start Date */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* 6. End Date */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* 7. Status Switch */}
          <TableCell className="py-4">
            <Skeleton className="h-5 w-9 rounded-full" />
          </TableCell>

          {/* 8. Percentage Value */}
          <TableCell className="py-4 px-2.5">
            <Skeleton className="h-4 w-8 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function VendorTxPromoTable({
  data,
  queryData,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  onRowClick,
}: MenuTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [actionId, setActionId] = useState<string | null>(null);

  const { mutate: toggleStatus, isPending: isToggling } = useTogglePromoStatus({
    page: queryData?.currentPage,
    limit: queryData?.limit,
    search: queryData?.searchQuery,
  });

  const allSelected = data.length > 0 && selected.size === data.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(data.map((i) => i.id)));
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleToggleStatus = (
    vendorId: string,
    promoId: string,
    currentStatus: PromotionStatus,
  ) => {
    setActionId(promoId);
    toggleStatus(
      { vendorId, promoId, currentStatus },
      {
        onSettled: () => setActionId(null),
      },
    );
  };

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-b border-gray-100 bg-gray-100">
          <TableHead className="w-12 pl-6">
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onCheckedChange={toggleAll}
              aria-label="Select all menu items"
            />
          </TableHead>
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            Business Name
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Business Category
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Business Adress
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Sart Date
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            End Date
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Percentage Value
          </TableHead>
          {/* <TableHead className="w-12 pr-6 text-right text-xs font-medium text-gray-500">
            Actions
          </TableHead> */}
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {isError && (
          <TableError colSpan={9} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && data.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={9}
              className="h-40 text-center text-sm text-gray-500"
            >
              No vendor promo data yet
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          data.map((vendor) => {
            const isSelected = selected.has(vendor.id);
            const isActive = vendor.promotions[0].status === "ACTIVE";
            const isActionPending = actionId === vendor.id;
            const promo = vendor.promotions[0];

            return (
              <React.Fragment key={vendor.id}>
                <TableRow
                  onClick={() => onRowClick?.(vendor.id)}
                  data-state={isSelected ? "selected" : undefined}
                  className={`border-b border-gray-50 align-top hover:bg-gray-50/60 cursor-pointer`}
                >
                  <TableCell
                    className="pl-6 pt-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(vendor.id)}
                      aria-label={`Select ${vendor.id}`}
                    />
                  </TableCell>
                  <TableCell className="py-4 ">
                    <span
                      className={`${getVendorColor(vendor.businessName)} inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-[4px]`}
                    >
                      {vendor.businessName}
                    </span>
                  </TableCell>

                  <TableCell className="py-4 text-sm">
                    {vendor.businessCategory}
                  </TableCell>

                  <TableCell className="py-4 text-sm min-w-[150px] max-w-[240px] whitespace-normal">
                    <p className="line-clamp-2 ">{vendor.businessAddress}</p>
                  </TableCell>

                  <TableCell className="py-4">
                    {formatDate3(promo.startDate ?? "")}
                  </TableCell>
                  <TableCell className="py-4">
                    {formatDate3(promo.endDate ?? "")}
                  </TableCell>
                  {/* status */}
                  <TableCell className="py-4">
                    <Switch
                      checked={isActive}
                      disabled={isActionPending && isToggling}
                      onClick={(e) => e.stopPropagation()}
                      onCheckedChange={() =>
                        handleToggleStatus(vendor.id, promo.id, promo.status)
                      }
                      className="data-checked:bg-green-400"
                      aria-label={`Toggle promo`}
                    />
                  </TableCell>

                  <TableCell className="py-4 text-sm">
                    {promo.percentageValue}%
                  </TableCell>
                </TableRow>
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}
