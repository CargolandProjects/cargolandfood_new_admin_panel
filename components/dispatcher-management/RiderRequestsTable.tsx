"use client";

import React, { useState } from "react";
import { CircleCheck, CircleX, Eye, Star } from "lucide-react";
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
import { getInitials, getVendorColor } from "@/lib/utils";
import { formatDate3 } from "@/lib/utils/formatTime";
import TableError from "@/components/vendor/VendorTableError";
import type { AdminApprovalStatus, Rider } from "@/lib/services/rider.service";

export type RiderRequestAction = "Approve" | "Decline" | "View";

interface RiderRequestsTableProps {
  riders: Rider[];
  activeId: string | null;
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry: () => void;
  onAction?: (action: RiderRequestAction, riderId: string) => void;
  showApproveDecline?: boolean;
}

const APPROVAL_STATUS_STYLES: Record<
  AdminApprovalStatus,
  { container: string; dot: string; label: string }
> = {
  APPROVE: {
    container: "bg-[#E6F4EA] text-[#328420]",
    dot: "bg-[#1FA84A]",
    label: "Approved",
  },
  PENDING: {
    container: "bg-gray-100 text-gray-600",
    dot: "bg-gray-600",
    label: "Pending Approval",
  },
  REJECT: {
    container: "bg-[#FDECEC] text-[#DF1C41]",
    dot: "bg-[#DF1C41]",
    label: "Declined",
  },
};

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 9 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50">
          <TableCell className="pl-6">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>

          <TableCell>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-3 w-16 rounded-md" />
              </div>
            </div>
          </TableCell>

          <TableCell>
            <Skeleton className="h-6 w-24 rounded-[4px]" />
          </TableCell>

          <TableCell>
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          <TableCell>
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          <TableCell>
            <Skeleton className="h-6 w-28 rounded-[4px]" />
          </TableCell>

          <TableCell className="pr-6">
            <div className="flex items-center justify-end gap-2">
              <Skeleton className="h-8 w-24 rounded-md" />
              <Skeleton className="h-8 w-24 rounded-md" />
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function RiderRequestsTable({
  riders,
  activeId,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  onAction,
  showApproveDecline = true,
}: RiderRequestsTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = riders.length > 0 && selected.size === riders.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(riders.map((r) => r.id)));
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
              aria-label="Select all riders"
            />
          </TableHead>
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            Vehicle Owner
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Vehicle Type
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Mobile number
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

        {isSuccess && riders.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={7}
              className="h-40 text-center text-sm text-gray-500"
            >
              No rider requests found.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          riders.length > 0 &&
          riders.map((rider) => {
            const isSelected = selected.has(rider.id);
            const isActionPending = activeId === rider.id;
            const statusStyle =
              APPROVAL_STATUS_STYLES[rider.adminApproved] ??
              APPROVAL_STATUS_STYLES.PENDING;
            const rating = (rider as Rider & { rating?: number }).rating ?? 0.0;

            return (
              <TableRow
                key={rider.id}
                data-state={isSelected ? "selected" : undefined}
                className={`${
                  isActionPending ? "animate-pulse" : ""
                } border-b border-gray-50 hover:bg-gray-50/60`}
              >
                <TableCell
                  className="pl-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleOne(rider.id)}
                    aria-label={`Select ${rider.fullName}`}
                  />
                </TableCell>

                {/* Vehicle Owner */}
                <TableCell className="py-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage
                        src={rider.profileImg ?? undefined}
                        alt={rider.fullName}
                      />
                      <AvatarFallback className="bg-[#0B1A2A] text-xs font-semibold text-[#F05A00]">
                        {getInitials(rider.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="leading-tight">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {rider.fullName}
                      </p>
                      <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                        <Star className="size-3.5 fill-[#F5B400] text-[#F5B400]" />
                        <span>{Number(rating).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </TableCell>

                {/* Vehicle Type */}
                <TableCell className="py-4">
                  <span
                    className={`${getVendorColor(rider.vehicleType)} inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-[4px]`}
                  >
                    {rider.vehicleType}
                  </span>
                </TableCell>

                {/* Mobile number */}
                <TableCell className="py-4 text-sm font-medium text-neutral-500">
                  {rider.phoneNumber}
                </TableCell>

                {/* Join Date */}
                <TableCell className="py-4 text-sm font-medium text-neutral-500">
                  {formatDate3(rider.createdAt)}
                </TableCell>

                {/* Status */}
                <TableCell className="py-4">
                  <span
                    className={`${statusStyle.container} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium`}
                  >
                    <span
                      className={`${statusStyle.dot} h-1.5 w-1.5 rounded-full`}
                    />
                    {statusStyle.label}
                  </span>
                </TableCell>

                {/* Action */}
                <TableCell
                  className="pr-6 py-4 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end gap-2">
                    {showApproveDecline && (
                      <>
                        <Button
                          disabled={isActionPending}
                          onClick={() => onAction?.("Approve", rider.id)}
                          className="h-8 gap-1.5 rounded-md bg-[#E3F3DF] px-3 text-xs font-medium text-[#16A34A] hover:bg-green-100"
                        >
                          <CircleCheck className="size-3.5" />
                          Approve
                        </Button>

                        <Button
                          disabled={isActionPending}
                          onClick={() => onAction?.("Decline", rider.id)}
                          className="h-8 gap-1.5 rounded-md bg-[#FBE5F0] px-3 text-xs font-medium text-[#DC2626] hover:bg-rose-100"
                        >
                          <CircleX className="size-3.5" />
                          Decline
                        </Button>
                      </>
                    )}

                    <Button
                      variant="outline"
                      onClick={() => onAction?.("View", rider.id)}
                      className="h-8 w-8 border-[#F05A00]/40 p-0 text-[#F05A00] hover:bg-[#FEF3EB] hover:text-[#F05A00]"
                      aria-label={`View ${rider.fullName}`}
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
