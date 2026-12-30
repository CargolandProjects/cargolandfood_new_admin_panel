"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate3, formatISOTimeStr } from "@/lib/utils/formatTime";
import VendorRowSkeleton from "../VendorRowSkeleton";
import TableError from "../VendorTableError";
import { Coupon } from "@/lib/services/coupon.service";

interface CouponTableProps {
  coupons: Coupon[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry: () => void;
}

export default function CouponTable({
  coupons,
  isLoading,
  isSuccess,
  isError,
  onRetry,
}: CouponTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = coupons.length > 0 && selected.size === coupons.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(coupons.map((c) => c.id)));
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
              aria-label="Select all coupons"
            />
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Coupon Code
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Time Duration
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Date Duration
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Discount Value
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Social
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <VendorRowSkeleton key={`skeleton-${i}`} />
          ))}

        {isError && (
          <TableError colSpan={6} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && coupons.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={6}
              className="h-40 text-center text-sm text-gray-500"
            >
              No current coupons available.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          coupons.length > 0 &&
          coupons.map((coupon) => {
            const isSelected = selected.has(coupon.id);

            return (
              <TableRow
                key={coupon.id}
                data-state={isSelected ? "selected" : undefined}
                className="border-b border-gray-50 hover:bg-gray-50/60"
              >
                <TableCell
                  className="pl-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleOne(coupon.id)}
                    aria-label={`Select ${coupon.couponCode}`}
                  />
                </TableCell>

                <TableCell className="text-sm text-gray-700">
                  {coupon.couponCode}
                </TableCell>

                <TableCell className="max-w-55 py-4">
                  <p className="line-clamp-2 whitespace-normal truncate text-sm font-medium text-gray-500">
                    {formatISOTimeStr(coupon.startTime ?? "")} -{" "}
                    {formatISOTimeStr(coupon.endTime ?? "")}
                  </p>
                </TableCell>

                <TableCell className="py-4">
                  <p className="line-clamp-2 whitespace-normal truncate text-sm font-medium text-gray-500">
                    {formatDate3(coupon.startDate)} -{" "}
                    {formatDate3(coupon.endDate)}
                  </p>
                </TableCell>

                <TableCell className="text-sm text-gray-700">
                  {coupon.discountPercent}%
                </TableCell>

                <TableCell className="text-sm text-gray-700">
                  {coupon.socialMedia}
                </TableCell>
              </TableRow>
            );
          })}
      </TableBody>
    </Table>
  );
}