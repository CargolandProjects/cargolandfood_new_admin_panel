"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate3, formatTime3 } from "@/lib/utils/formatTime";
import TableError from "../vendor/VendorTableError";
import {
  RegistrationCategory,
  RegistrationRecord,
  RegistrationStatus,
} from "@/lib/services/users.service";

interface UserAcquisitionTableProps {
  data: RegistrationRecord[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const CATEGORY_CONFIG: Record<
  RegistrationCategory,
  { label: string; style: string }
> = {
  CUSTOMERS: {
    label: "Customer",
    style: "bg-[#E0F2FE] text-[#0369A1]",
  },
  VENDORS: {
    label: "Vendor",
    style: "bg-[#FEF3EB] text-[#B64504]",
  },
  RIDERS: {
    label: "Rider",
    style: "bg-[#FCE7F3] text-[#BE185D]",
  },
};

const STATUS_CONFIG: Record<
  RegistrationStatus,
  { label: string; container: string; dot: string }
> = {
  ACTIVE: {
    label: "Active",
    container: "bg-[#E6F4EA] text-[#328420]",
    dot: "bg-[#1FA84A]",
  },
  APPROVE: {
    label: "Approved",
    container: "bg-[#E6F4EA] text-[#328420]",
    dot: "bg-[#1FA84A]",
  },
  PENDING: {
    label: "Pending",
    container: "bg-[#FEF3EB] text-[#B64504]",
    dot: "bg-[#B64504]",
  },
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 10 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-top">
          {/* ID */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-20 rounded-md" />
          </TableCell>

          {/* Name + avatar */}
          <TableCell className="py-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-4 w-32 rounded-md" />
            </div>
          </TableCell>

          {/* Category */}
          <TableCell className="py-4">
            <Skeleton className="h-6 w-20 rounded-[4px]" />
          </TableCell>

          {/* Zone */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* Registered */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-3 w-14 rounded-md mt-1.5" />
          </TableCell>

          {/* Status */}
          <TableCell className="py-4">
            <Skeleton className="h-6 w-20 rounded-[4px]" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function UserAcquisitionTable({
  data,
  isLoading,
  isSuccess,
  isError,
  onRetry,
}: UserAcquisitionTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-b border-gray-100 bg-[#F7F7F7] hover:bg-[#F7F7F7]">
          <TableHead className="py-3 pl-6 text-xs font-medium text-gray-500">
            ID
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Name
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Category
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Zone
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Registered
          </TableHead>
          <TableHead className="pr-6 text-xs font-medium text-gray-500">
            Status
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {isError && (
          <TableError colSpan={6} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && data.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={6}
              className="h-40 text-center text-sm text-gray-500"
            >
              No acquisition records found.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          data.map((record) => {
            const category = CATEGORY_CONFIG[record.category] ?? {
              label: record.category,
              style: "bg-gray-100 text-gray-600",
            };

            const status = STATUS_CONFIG[record.status] ?? {
              label: record.status,
              container: "bg-gray-100 text-gray-600",
              dot: "bg-gray-400",
            };

            return (
              <React.Fragment key={record.id}>
                <TableRow className="border-b border-gray-50 align-middle hover:bg-gray-50/60">
                  <TableCell className="py-4 pl-6 text-sm font-medium text-gray-800 max-w-[110px] truncate">
                    {record.id}
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarImage
                          src={record.image || undefined}
                          alt={record.name}
                        />
                        <AvatarFallback className="bg-[#FDE7DA] text-[11px] font-semibold text-[#B64504]">
                          {getInitials(record.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium text-gray-900">
                        {record.name}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <span
                      className={`${category.style} inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-[4px]`}
                    >
                      {category.label}
                    </span>
                  </TableCell>

                  <TableCell className="py-4 text-sm text-gray-700">
                    {record.zone ?? "—"}
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="text-sm font-medium text-gray-800">
                      {formatDate3(record.registeredAt)}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {formatTime3(record.registeredAt)}
                    </div>
                  </TableCell>

                  <TableCell className="py-4 pr-6">
                    <span
                      className={`${status.container} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium`}
                    >
                      <span
                        className={`${status.dot} h-1.5 w-1.5 rounded-full`}
                      />
                      {status.label}
                    </span>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}