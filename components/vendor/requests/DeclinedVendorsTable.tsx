"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { getInitials } from "@/lib/utils";
import type { VendorListVendor } from "@/lib/services/vendor.service";
import TableError from "../VendorTableError";
import { formatDate3 } from "@/lib/utils/formatTime";
import { PendingActions } from "./PendingRequests";

interface VendorsTableProps {
  vendors: VendorListVendor[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry: () => void;
  onAction?: (action: PendingActions, vendorId: string) => void;
  onRowClick?: (vendorId: string) => void;
}

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50">
          {/* 1. Checkbox */}
          <TableCell className="pl-6">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>

          {/* 2. Vendors (Avatar + 3 lines) */}
          <TableCell>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-3 w-40 rounded-md" />
                <Skeleton className="h-3 w-24 rounded-md" />
              </div>
            </div>
          </TableCell>

          {/* 3. Business Category */}
          <TableCell>
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* 4. Mobile Number */}
          <TableCell>
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* 5. Join Date */}
          <TableCell>
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* 6. Status (Declined pill) */}
          <TableCell>
            <Skeleton className="h-6 w-20 rounded-[4px]" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function DeclinedVendorsTable({
  vendors,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  onRowClick,
}: VendorsTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = vendors.length > 0 && selected.size === vendors.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(vendors.map((v) => v.id)));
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
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            Vendors
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Business Category
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Mobile Number
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Join Date
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {isError && (
          <TableError colSpan={10} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && vendors.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={6}
              className="h-40 text-center text-sm text-gray-500"
            >
              No declined vendors yet.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          vendors.length > 0 &&
          vendors.map((vendor) => {
            const fullName = [vendor.firstName, vendor.lastName]
              .filter(Boolean)
              .join(" ");
            const isSelected = selected.has(vendor.id);

            return (
              <TableRow
                key={vendor.id}
                data-state={isSelected ? "selected" : undefined}
                onClick={() => onRowClick?.(vendor.id)}
                className="cursor-pointer border-b border-gray-50 hover:bg-gray-50/60"
              >
                <TableCell
                  className="pl-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleOne(vendor.id)}
                    aria-label={`Select ${vendor.businessName}`}
                  />
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage
                        src={vendor.profileImg}
                        alt={vendor.businessName}
                      />
                      <AvatarFallback className="bg-orange-100 text-orange-600">
                        {getInitials(vendor.businessName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 leading-tight">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {vendor.businessName}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {vendor.businessEmail}
                      </p>
                      <p className="truncate text-xs text-gray-400">
                        {fullName}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-sm text-gray-700">
                  {vendor.businessCategory}
                </TableCell>
                <TableCell className="text-sm text-gray-700">
                  {vendor.mobileNumber}
                </TableCell>
                <TableCell className="text-sm">
                  {formatDate3(vendor.createdAt)}
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium bg-red-50 text-red-600">
                    <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-red-600" />
                    Declined
                  </span>
                </TableCell>
              </TableRow>
            );
          })}
      </TableBody>
    </Table>
  );
}
