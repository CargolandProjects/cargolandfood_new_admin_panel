"use client";

import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { MoreVertical, Star } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { getVendorColor } from "@/lib/utils";
import TableError from "../vendor/VendorTableError";
import { Rider } from "@/lib/services/rider.service";
import { DispatcherAction } from "@/app/(dashboard)/dispatcher-management/page";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";

interface DispatchersTableProps {
  data: Rider[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onAction?: (action: DispatcherAction, rider: Rider) => void;
  onRowClick?: (rider: Rider) => void;
}

type DisplayStatus =
  | "ACTIVE"
  | "ON_LEAVE"
  | "ON_PROBATION"
  | "INACTIVE"
  | "PENDING"
  | "SUSPENDED";

const STATUS_STYLES: Record<
  DisplayStatus,
  { container: string; dot: string; label: string }
> = {
  ACTIVE: {
    container: "bg-[#E6F4EA] text-[#328420]",
    dot: "bg-[#1FA84A]",
    label: "Active",
  },
  ON_LEAVE: {
    container: "bg-[#FEF9C3] text-[#854D0E]",
    dot: "bg-[#EAB308]",
    label: "On Leave",
  },
  ON_PROBATION: {
    container: "bg-[#FDECEC] text-[#DF1C41]",
    dot: "bg-[#DF1C41]",
    label: "On Probation",
  },
  INACTIVE: {
    container: "bg-[#F3F4F6] text-[#4B5563]",
    dot: "bg-[#6B7280]",
    label: "Inactive",
  },
  PENDING: {
    container: "bg-[#FEF3EB] text-[#B64504]",
    dot: "bg-[#B64504]",
    label: "Pending",
  },
  SUSPENDED: {
    container: "bg-[#FDECEC] text-[#DF1C41]",
    dot: "bg-[#DF1C41]",
    label: "Suspended",
  },
};

const getRiderDisplayStatus = (rider: Rider): DisplayStatus => {
  if (rider.isSuspended) return "SUSPENDED";

  if (rider.adminApproved === "PENDING") return "PENDING";

  if (rider.adminApproved === "REJECT") return "INACTIVE";

  if (rider.adminApproved === "APPROVE") {
    return rider.isActive ? "ACTIVE" : "INACTIVE";
  }

  return "INACTIVE";
};

const formatJoinDate = (dateStr: string) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";
  const day = date.toLocaleDateString("en-GB", { day: "2-digit" });
  const month = date.toLocaleDateString("en-GB", { month: "short" });
  const year = date.getFullYear();
  return `${day} ${month}, ${year}`;
};

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 10 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-middle">
          <TableCell className="pl-6 pt-5">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>

          <TableCell className="py-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-3 w-12 rounded-md" />
              </div>
            </div>
          </TableCell>

          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          <TableCell className="py-4">
            <Skeleton className="h-6 w-28 rounded-[4px]" />
          </TableCell>

          <TableCell className="py-4">
            <Skeleton className="h-4 w-8 rounded-md" />
          </TableCell>

          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          <TableCell className="py-4">
            <Skeleton className="h-6 w-24 rounded-[4px]" />
          </TableCell>

          <TableCell className="py-4">
            <Skeleton className="h-5 w-5 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function DispatchersTable({
  data,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  onAction,
  onRowClick,
}: DispatchersTableProps) {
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

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-b border-gray-100 bg-gray-100">
          <TableHead className="w-12 pl-6">
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onCheckedChange={toggleAll}
              aria-label="Select all dispatchers"
            />
          </TableHead>
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            Employee Name
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Mobile Number
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Zone
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Total Orders
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Join Date
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
          <TableHead className="w-12 pr-6 text-right text-xs font-medium text-gray-500">
            Action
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
              No dispatcher riders found.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          data.map((rider) => {
            const isSelected = selected.has(rider.id);
            const displayStatus = getRiderDisplayStatus(rider);
            const statusStyle = STATUS_STYLES[displayStatus];
            const zoneLabel = rider.zoneName ?? "No Zone";
            const rating = (rider as Rider & { rating?: number }).rating ?? 0.0;

            return (
              <React.Fragment key={rider.id}>
                <TableRow
                  onClick={() => onRowClick?.(rider)}
                  data-state={isSelected ? "selected" : undefined}
                  className="border-b border-gray-50 align-middle hover:bg-gray-50/60 cursor-pointer"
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

                  {/* Employee Name + Rating */}
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      {rider.profileImg ? (
                        <img
                          src={rider.profileImg}
                          alt={rider.fullName}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B1A2A] text-xs font-semibold text-[#F05A00]">
                          {rider.fullName
                            .split(" ")
                            .slice(0, 2)
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()}
                        </div>
                      )}
                      <div className="leading-tight">
                        <p className="text-sm font-medium text-gray-900">
                          {rider.fullName}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500">
                          <Star className="size-3.5 text-[#F5B400] fill-[#F5B400]" />
                          <span>{Number(rating).toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Mobile Number */}
                  <TableCell className="py-4 text-sm font-medium text-neutral-500">
                    {rider.phoneNumber}
                  </TableCell>

                  {/* Zone */}
                  <TableCell className="py-4">
                    <span
                      className={`${getVendorColor(zoneLabel)} inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-[4px]`}
                    >
                      {zoneLabel}
                    </span>
                  </TableCell>

                  {/* Total Orders */}
                  <TableCell className="py-4 text-sm font-medium text-neutral-600">
                    {Number(rider.totalDeliveredOrder ?? 0).toLocaleString()}
                  </TableCell>

                  {/* Join Date */}
                  <TableCell className="py-4 text-sm font-medium text-neutral-500">
                    {formatJoinDate(rider.createdAt)}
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
                        <DropdownMenuItem
                          className="text-xs font-medium cursor-pointer"
                          onClick={() => onAction?.("view", rider)}
                        >
                          View
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}
