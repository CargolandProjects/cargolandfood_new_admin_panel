"use client";

import { useState } from "react";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatDate3, formatISOTimeStr, formatTime2, getInitials } from "@/lib/utils";
import VendorRowSkeleton from "../VendorRowSkeleton";
import TableError from "../VendorTableError";
import { CouponAction } from "@/app/(dashboard)/promotion-management/page";
import { Coupon } from "@/lib/services/coupon.service";

interface VendorsTableProps {
  coupons: Coupon[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry: () => void;
  onAction?: (action: CouponAction, coupon: Coupon) => void;
  onRowClick?: (couponId: string) => void;
}

const formatNaira = (value: number) => `₦${value.toLocaleString()}`;

export default function CouponTable({
  coupons,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  onAction,
  onRowClick,
}: VendorsTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = coupons.length > 0 && selected.size === coupons.length;
  const someSelected = selected.size > 0 && !allSelected;

  console.log("coupons", coupons);
  console.log("conditions", !isLoading && isSuccess && coupons.length > 0);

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
              aria-label="Select all vendors"
            />
          </TableHead>
          {/* <TableHead className="py-3 text-xs font-medium text-gray-500">
            Vendors
          </TableHead> */}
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
          <TableHead className="w-12 pr-6 text-right text-xs font-medium text-gray-500">
            Action
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <VendorRowSkeleton key={`skeleton-${i}`} />
          ))}

        {isError && (
          <TableError colSpan={10} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && coupons.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={9}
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
            // const fullName = [coupon.firstName, coupon.lastName]
            //   .filter(Boolean)
            //   .join(" ");
            const isSelected = selected.has(coupon.id);

            return (
              <TableRow
                key={coupon.id}
                data-state={isSelected ? "selected" : undefined}
                onClick={() => onRowClick?.(coupon.id)}
                className="cursor-pointer border-b border-gray-50 hover:bg-gray-50/60"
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

                {/* Time Duration */}
                <TableCell className="max-w-55 py-4">
                  <p className="line-clamp-2 text-sm whitespace-normal truncate font-medium text-gray-500">
                    {formatISOTimeStr(coupon.startTime ?? "")} -{" "}
                    {formatISOTimeStr(coupon.endTime ?? "")}
                  </p>
                </TableCell>
                {/* Date duration */}
                <TableCell className="py-4">
                  <p className="line-clamp-2 text-sm whitespace-normal truncate font-medium text-gray-500">
                    {formatDate3(coupon.startDate)} -{" "}
                    {formatDate3(coupon.endDate)}
                  </p>
                </TableCell>

                {/* <TableCell>
                  <StatusBadge active={coupon.isActive} />
                </TableCell> */}

                <TableCell className="text-sm text-gray-700">
                  {coupon.discountPercent}%
                </TableCell>

                <TableCell className="text-sm text-gray-700">
                  {coupon.socialMedia}
                </TableCell>

                <TableCell
                  className="pr-6 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <MoreVertical className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-23.5!">
                      {/* <DropdownMenuItem
                        className="text-xs font-medium cursor-pointer"
                        onClick={() => onAction?.("view", coupon)}
                      >
                        View
                      </DropdownMenuItem> */}
                      <DropdownMenuItem
                        className="text-xs font-medium cursor-pointer"
                        onClick={() => onAction?.("edit", coupon)}
                      >
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-xs font-medium text-red-600 hover:text-red-600! cursor-pointer"
                        onClick={() => onAction?.("delete", coupon)}
                      >
                        Delete
                      </DropdownMenuItem>
                      {/* <DropdownMenuItem
                        className="text-xs font-medium text-red-600 hover:text-red-600! cursor-pointer"
                        onClick={() => onAction?.("delete", vendor)}
                      >
                        Delete
                      </DropdownMenuItem> */}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
      </TableBody>
    </Table>
  );
}
