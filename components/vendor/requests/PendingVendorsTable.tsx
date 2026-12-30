"use client";

import { useState } from "react";
import { CircleCheck, CircleX, Eye } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
import { StatusBadge } from "../VendorsTable";

export type PendingVendorActions = "Approve" | "Reject";

interface VendorsTableProps {
  vendors: VendorListVendor[];
  activeId: string | null;
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  isActions?: { isApproving: boolean; isRejecting: boolean };
  onRetry: () => void;
  onAction?: (action: PendingVendorActions, vendorId: string) => void;
  onRowClick?: (vendorId: string) => void;
}

const TableLoadingSkeleton = () => (
  <>
    {Array.from({ length: 6 }).map((_, index) => (
      <TableRow key={index} className="border-b border-gray-50">
        <TableCell className="pl-6">
          <Skeleton className="h-4 w-4 rounded-sm" />
        </TableCell>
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
        <TableCell>
          <Skeleton className="h-4 w-24 rounded-md" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-24 rounded-md" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-24 rounded-md" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-6 w-32 rounded-[4px]" />
        </TableCell>
        <TableCell className="pr-6">
          <div className="flex items-center justify-end gap-3">
            <Skeleton className="h-9 w-24 rounded-lg" />
            <Skeleton className="h-9 w-24 rounded-lg" />
            <Skeleton className="h-9 w-9 rounded-lg" />
          </div>
        </TableCell>
      </TableRow>
    ))}
  </>
);

export default function PendingVendorsTable({
  vendors,
  activeId,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  isActions,
  onAction,
  onRowClick,
}: VendorsTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = vendors.length > 0 && selected.size === vendors.length;
  const someSelected = selected.size > 0 && !allSelected;

  const isCurrentAction = isActions?.isApproving || isActions?.isRejecting;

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
          <TableHead className="text-xs font-medium text-gray-500">
            Action
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {isError && (
          <TableError colSpan={7} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && vendors.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={7}
              className="h-40 text-center text-sm text-gray-500"
            >
              No vendors found.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          vendors.map((vendor) => {
            const fullName = [vendor.firstName, vendor.lastName]
              .filter(Boolean)
              .join(" ");
            const isSelected = selected.has(vendor.id);
            const isActionPending = activeId === vendor.id;

            return (
              <TableRow
                key={vendor.id}
                data-state={isSelected ? "selected" : undefined}
                onClick={() => onRowClick?.(vendor.id)}
                className={`${
                  isActionPending ? "animate-pulse" : ""
                } cursor-pointer border-b border-gray-50 hover:bg-gray-50/60`}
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
                  <StatusBadge active={false} inactiveText="Pending Approval" />
                </TableCell>
                <TableCell
                  className="pr-6 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      onClick={() => onAction?.("Approve", vendor.id)}
                      disabled={isCurrentAction}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border bg-[#E3F3DF] px-6 py-2.5 text-xs font-medium text-[#16A34A] transition-colors hover:bg-green-100 active:scale-95"
                    >
                      <CircleCheck className="size-3.75" />
                      <span>Approve</span>
                    </Button>

                    <Button
                      onClick={() => onAction?.("Reject", vendor.id)}
                      disabled={isCurrentAction}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border bg-[#FBE5F0] px-6 py-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-rose-100 active:scale-95"
                    >
                      <CircleX className="size-3.75" />
                      <span>Decline</span>
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => onRowClick?.(vendor.id)}
                      className="h-9 w-9 border-[#F05A00]/40 p-0 text-[#F05A00] hover:bg-[#FEF3EB] hover:text-[#F05A00]"
                      aria-label={`View ${vendor.businessName}`}
                    >
                      <Eye className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
      </TableBody>
    </Table>
  );
}
