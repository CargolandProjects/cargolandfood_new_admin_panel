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
import { formatDate3, formatTime3 } from "@/lib/utils/formatTime";
import { Visitor } from "@/lib/services/users.service";
import TableError from "@/components/vendor/VendorTableError";

interface AdsVisitorsTableProps {
  data: Visitor[];
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const TableLoadingSkeleton = () => {
  return (
    <>
      {Array.from({ length: 8 }).map((_, index) => (
        <TableRow key={index} className="border-b border-gray-50 align-top">
          {/* 1. Checkbox */}
          <TableCell className="pl-6 pt-5">
            <Skeleton className="h-4 w-4 rounded-sm" />
          </TableCell>

          {/* 2. Visitor ID */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-28 rounded-md" />
          </TableCell>

          {/* 3. IP Address */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
          </TableCell>

          {/* 4. Visit Count */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-8 rounded-md" />
          </TableCell>

          {/* 5. User Agent */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-48 rounded-md" />
          </TableCell>

          {/* 6. First Seen */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md mt-1.5" />
          </TableCell>

          {/* 7. Last Seen */}
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md mt-1.5" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function AdsVisitorsTable({
  data,
  isLoading,
  isSuccess,
  isError,
  onRetry,
}: AdsVisitorsTableProps) {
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
              aria-label="Select all visitors"
            />
          </TableHead>
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            Visitor ID
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Visits
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            User Agent
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            First Seen
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Last Seen
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {isError && (
          <TableError colSpan={7} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && data.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={7}
              className="h-40 text-center text-sm text-gray-500"
            >
              No ad visitors found for this period.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          data.map((visitor) => {
            const isSelected = selected.has(visitor.id);

            return (
              <React.Fragment key={visitor.id}>
                <TableRow
                  data-state={isSelected ? "selected" : undefined}
                  className="border-b border-gray-50 align-top hover:bg-gray-50/60 cursor-pointer"
                >
                  <TableCell
                    className="pl-6"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(visitor.id)}
                      aria-label={`Select ${visitor.visitorId}`}
                    />
                  </TableCell>

                  <TableCell className="py-4 text-sm font-medium text-gray-900 max-md:max-w-[130px] truncate">
                    {visitor.visitorId}
                  </TableCell>

                  <TableCell className="py-4 text-sm font-medium text-neutral-500">
                    {visitor.visitCount}
                  </TableCell>

                  <TableCell className="py-4 text-sm font-medium text-neutral-500 max-w-[260px]">
                    <p
                      className="line-clamp-2 break-words"
                      title={visitor.userAgent}
                    >
                      {visitor.userAgent || "—"}
                    </p>
                  </TableCell>

                  <TableCell className="py-4 font-medium">
                    {formatDate3(visitor.firstSeen ?? "")}
                    <p className="text-sm text-gray-400">
                      {formatTime3(visitor.firstSeen ?? "")}
                    </p>
                  </TableCell>

                  <TableCell className="py-4 font-medium">
                    {formatDate3(visitor.lastSeen ?? "")}
                    <p className="text-sm text-gray-400">
                      {formatTime3(visitor.lastSeen ?? "")}
                    </p>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}
