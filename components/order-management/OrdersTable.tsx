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
import { Skeleton } from "@/components/ui/skeleton";
import { getVendorColor, ORDER_STATUS_LABELS, statusStyles } from "@/lib/utils";
import { formatDate3, formatTime3 } from "@/lib/utils/formatTime";
import TableError from "../vendor/VendorTableError";
import { Order } from "@/lib/services/order.service";
import OrderDetailsModal from "./OrderDetailsModal";

interface OrdersTableProps {
  data: Order[];
  selectedId?: string | null;
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  setSelectedId: (v: string | null) => void;
  onAction?: (order: Order) => void;
}

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 10 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-top">
          <TableCell className="pl-6 pt-5">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-16 rounded-md" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-6 w-28 rounded-[4px]" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-8 rounded-md" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-20 rounded-md" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md mt-1.5" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-6 w-24 rounded-[4px]" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function OrdersTable({
  data,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  selectedId,
  setSelectedId,
}: OrdersTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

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

  const handleSelect = (id: string) => {
    setSelectedId(id === selectedId ? null : id);
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="border-b border-gray-100 bg-gray-100">
            <TableHead className="w-12 pl-6">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onCheckedChange={toggleAll}
                aria-label="Select all orders"
              />
            </TableHead>
            <TableHead className="py-3 text-xs font-medium text-gray-500">
              ID
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500">
              Vendor
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500">
              Customer
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500">
              Items
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500">
              Order Values
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500">
              Date and Time
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading && <TableLoadingSkeleton />}

          {isError && (
            <TableError colSpan={8} onRetry={onRetry} isRetrying={isLoading} />
          )}

          {isSuccess && data.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={8}
                className="h-40 text-center text-sm text-gray-500"
              >
                No orders found.
              </TableCell>
            </TableRow>
          )}

          {!isLoading &&
            isSuccess &&
            data.map((order) => {
              const isSelected = selected.has(order.id);
              const statusStyle =
                statusStyles[order.status] ?? statusStyles.NEW;

              return (
                <React.Fragment key={order.id}>
                  <TableRow
                    data-state={isSelected ? "selected" : undefined}
                    onClick={() => handleSelect(order.id)}
                    className="border-b border-gray-50 align-top hover:bg-gray-50/60 cursor-pointer"
                  >
                    <TableCell
                      className="pl-6"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleOne(order.id)}
                        aria-label={`Select ${order.orderNumber}`}
                      />
                    </TableCell>

                    <TableCell className="py-4 text-sm font-medium text-gray-900">
                      {order.orderNumber}
                    </TableCell>

                    <TableCell className="py-4">
                      <span
                        className={`${getVendorColor(order.vendorName)} inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-[4px]`}
                      >
                        {order.vendorName}
                      </span>
                    </TableCell>

                    <TableCell className="py-4">{order.userName}</TableCell>
                    <TableCell className="py-4">{order.items.length}</TableCell>

                    <TableCell className="py-4 text-sm font-medium text-neutral-500">
                      ₦{Number(order.total).toLocaleString()}
                    </TableCell>

                    <TableCell className="py-4 font-medium">
                      {formatDate3(order.createdAt)}
                      <p className="text-sm text-gray-400">
                        {formatTime3(order.createdAt)}
                      </p>
                    </TableCell>

                    <TableCell className="py-4">
                      <span
                        className={`${statusStyle?.containerStyles} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium`}
                      >
                        <span
                          className={`${statusStyle?.bgcolor} h-1.5 w-1.5 rounded-full`}
                        />
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                    </TableCell>
                  </TableRow>
                  <OrderDetailsModal
                    order={order}
                    open={selectedId === order.id}
                    onOpenChange={handleSelect}
                  />
                </React.Fragment>
              );
            })}
        </TableBody>
      </Table>
    </>
  );
}
