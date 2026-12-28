"use client";

import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate3, formatTime3 } from "@/lib/utils/formatTime";
import type { VendorTransaction } from "@/lib/services/rider.service";

interface DispatcherTransactionTableProps {
  transactions: VendorTransaction[];
  isLoading?: boolean;
}

const TYPE_STYLES: Record<
  VendorTransaction["type"],
  { label: string; container: string }
> = {
  DEBIT: {
    label: "Payout",
    container: "bg-[#E0F2FE] text-[#0369A1]",
  },
  CREDIT: {
    label: "Withdraw",
    container: "bg-[#E6F4EA] text-[#328420]",
  },
};

const STATUS_STYLES: Record<
  VendorTransaction["status"],
  { label: string; container: string; dot: string }
> = {
  PAID: {
    label: "Successful",
    container: "bg-[#E6F4EA] text-[#328420]",
    dot: "bg-[#1FA84A]",
  },
  PENDING: {
    label: "Pending",
    container: "bg-[#FEF9C3] text-[#854D0E]",
    dot: "bg-[#EAB308]",
  },
};

const TableLoadingSkeleton = () => (
  <>
    {Array.from({ length: 8 }).map((_, index) => (
      <TableRow key={index} className="border-b border-gray-50 align-top">
        <TableCell className="pl-6 pt-5">
          <Skeleton className="h-4 w-4 rounded-sm" />
        </TableCell>
        <TableCell className="py-4">
          <Skeleton className="h-4 w-20 rounded-md" />
        </TableCell>
        <TableCell className="py-4">
          <Skeleton className="h-4 w-36 rounded-md" />
        </TableCell>
        <TableCell className="py-4">
          <Skeleton className="h-6 w-20 rounded-[4px]" />
        </TableCell>
        <TableCell className="py-4">
          <Skeleton className="h-4 w-20 rounded-md" />
        </TableCell>
        <TableCell className="py-4">
          <Skeleton className="h-4 w-24 rounded-md" />
          <Skeleton className="h-3 w-16 rounded-md mt-1.5" />
        </TableCell>
        <TableCell className="py-4">
          <Skeleton className="h-4 w-24 rounded-md" />
        </TableCell>
        <TableCell className="py-4">
          <Skeleton className="h-6 w-24 rounded-[4px]" />
        </TableCell>
      </TableRow>
    ))}
  </>
);

export default function DispatcherTransactionTable({
  transactions,
  isLoading,
}: DispatcherTransactionTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected =
    transactions.length > 0 && selected.size === transactions.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(
      allSelected ? new Set() : new Set(transactions.map((t) => t.id)),
    );
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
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
              aria-label="Select all transactions"
            />
          </TableHead>
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            ID
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Details
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Type
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Amount
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Date/ Time
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Method
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {!isLoading && transactions.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={8}
              className="h-40 text-center text-sm text-gray-500"
            >
              No transaction history yet.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          transactions.map((tx) => {
            const isSelected = selected.has(tx.id);
            const typeStyle = TYPE_STYLES[tx.type] ?? TYPE_STYLES.DEBIT;
            const statusStyle =
              STATUS_STYLES[tx.status] ?? STATUS_STYLES.PENDING;

            return (
              <TableRow
                key={tx.id}
                data-state={isSelected ? "selected" : undefined}
                className="border-b border-gray-50 align-top hover:bg-gray-50/60"
              >
                <TableCell className="pl-6 pt-4">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleOne(tx.id)}
                    aria-label={`Select transaction ${tx.reference}`}
                  />
                </TableCell>

                <TableCell className="py-4 text-sm font-medium text-gray-900">
                  {tx.reference || tx.id.slice(0, 8)}
                </TableCell>

                <TableCell className="py-4 text-sm font-medium text-gray-800">
                  {tx.description ||
                    (tx.orderId ? `Order #${tx.orderId.slice(0, 8)}` : "—")}
                </TableCell>

                <TableCell className="py-4">
                  <span
                    className={`inline-flex items-center rounded-[4px] px-2.5 py-1 text-xs font-medium ${typeStyle.container}`}
                  >
                    {typeStyle.label}
                  </span>
                </TableCell>

                <TableCell className="py-4 text-sm font-medium text-neutral-600">
                  ₦{Number(tx.amount || 0).toLocaleString()}
                </TableCell>

                <TableCell className="py-4">
                  <p className="text-sm font-medium text-gray-800">
                    {formatDate3(tx.createdAt)}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatTime3(tx.createdAt)}
                  </p>
                </TableCell>

                <TableCell className="py-4 text-sm font-medium text-neutral-500">
                  Bank transfer
                </TableCell>

                <TableCell className="py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium ${statusStyle.container}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                    />
                    {statusStyle.label}
                  </span>
                </TableCell>
              </TableRow>
            );
          })}
      </TableBody>
    </Table>
  );
}
