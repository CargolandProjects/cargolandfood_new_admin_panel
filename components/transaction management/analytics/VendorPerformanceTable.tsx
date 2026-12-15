"use client";

import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { MenuAction } from "@/components/vendor/menu/VendorMenuPageContent";
import TableError from "@/components/vendor/VendorTableError";
import { getVendorColor } from "@/lib/utils";
import { VendorPerformanceData } from "@/lib/services/transaction.service";
import { Skeleton } from "@/components/ui/skeleton";

interface MenuTableProps {
  data: VendorPerformanceData[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onAction?: (action: MenuAction, id: string) => void;
}

// Replicating the exact same local skeleton pattern
const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-top">
          {/* 1. Checkbox */}
          <TableCell className="pl-6 pt-4">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>

          {/* 2. ID (truncated UUID) */}
          <TableCell className="py-4 max-w-25 truncate">
            <Skeleton className="h-4 w-20 rounded-md" />
          </TableCell>

          {/* 3. Vendor (Pill shape) */}
          <TableCell className="py-4">
            <Skeleton className="h-6 w-24 rounded-[4px]" />
          </TableCell>

          {/* 4. Orders */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-8 rounded-md" />
          </TableCell>

          {/* 5. Order Value */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-20 rounded-md" />
          </TableCell>

          {/* 6. Completed orders */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-8 rounded-md" />
          </TableCell>

          {/* 7. Cancel rate */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-12 rounded-md" />
          </TableCell>

          {/* 8. Discount rate */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-12 rounded-md" />
          </TableCell>

          {/* 9. Free delivery */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-16 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function VendorPerformanceTable({
  data,
  isLoading,
  isSuccess,
  isError,
  onRetry,
}: MenuTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = data.length > 0 && selected.size === data.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(data.map((i) => i.vendorId)));
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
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
            ID
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Vendor
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Orders
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Order Value
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Completed orders
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Cancel rate
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Discount rate
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Free delivery
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {/* Use the local skeleton here */}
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
              No vendor performance data yet.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          data.map((p) => {
            const isSelected = selected.has(p.vendorId);

            return (
              <React.Fragment key={p.vendorId}>
                <TableRow
                  data-state={isSelected ? "selected" : undefined}
                  className={`border-b border-gray-50 align-top hover:bg-gray-50/60 cursor-pointer`}
                >
                  <TableCell
                    className="pl-6"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(p.vendorId)}
                      aria-label={`Select ${p.vendorId}`}
                    />
                  </TableCell>
                  <TableCell className="py-4 max-w-25 truncate">
                    {p.vendorId}
                  </TableCell>
                  <TableCell className="py-4 ">
                    <span
                      className={`${getVendorColor(p.vendorName)} inline-flex items-center px-1.5 py-0.5 rounded-[4px]`}
                    >
                      {p.vendorName}
                    </span>
                  </TableCell>

                  <TableCell className="py-4">
                    {Number(p.orders).toLocaleString()}
                  </TableCell>

                  <TableCell className="py-4">
                    {`₦${Number(p.orderValue).toLocaleString()}`}
                  </TableCell>

                  <TableCell className="py-4">
                    {Number(p.completedOrders).toLocaleString()}
                  </TableCell>

                  <TableCell className="py-4">
                    {Number(p.cancelRate).toLocaleString()}%
                  </TableCell>

                  <TableCell className="py-4">
                    {Number(p.discountRate).toLocaleString()}%
                  </TableCell>

                  <TableCell className="py-4">
                    {`₦${Number(p.freeDelivery).toLocaleString()}`}
                  </TableCell>
                </TableRow>
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}
