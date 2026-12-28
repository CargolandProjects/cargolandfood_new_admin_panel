"use client";

import React, { useState } from "react";
import { MoreVertical } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import TableError from "@/components/vendor/VendorTableError";
import type { Zone, ZoneType } from "@/lib/services/zone.service";

const ZONE_TYPE_STYLES: Record<ZoneType, string> = {
  CITY: "bg-blue-100 text-blue-700",
  LOCAL: "bg-[#E6F4EA] text-[#328420]",
  EXPRESS: "bg-[#FEF3EB] text-[#B64504]",
  PROMO: "bg-pink-100 text-pink-700",
};

interface ZonesTableProps {
  zones: Zone[];
  activeStatusId: string | null;
  isToggling?: boolean;
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry: () => void;
  onToggleStatus: (zoneId: string) => void;
  onView: (zone: Zone) => void;
  onDelete: (zone: Zone) => void;
}

const TableLoadingSkeleton = () => (
  <>
    {Array.from({ length: 8 }).map((_, idx) => (
      <TableRow key={idx} className="border-b border-gray-50">
        <TableCell className="pl-6">
          <Skeleton className="h-4 w-4 rounded-sm" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-16 rounded-md" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-32 rounded-md" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-6 w-20 rounded-full" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-8 rounded-md" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-8 rounded-md" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-5 w-9 rounded-full" />
        </TableCell>
        <TableCell className="pr-6">
          <Skeleton className="ml-auto h-6 w-6 rounded-md" />
        </TableCell>
      </TableRow>
    ))}
  </>
);

export default function ZonesTable({
  zones,
  activeStatusId,
  isToggling,
  isLoading,
  isSuccess,
  isError,
  onRetry,
  onToggleStatus,
  onView,
  onDelete,
}: ZonesTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = zones.length > 0 && selected.size === zones.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(zones.map((z) => z.id)));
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
    <Table className="min-w-[1000px]">
      <TableHeader>
        <TableRow className="border-b border-gray-100 bg-gray-100">
          <TableHead className="w-12 pl-6">
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onCheckedChange={toggleAll}
              aria-label="Select all zones"
            />
          </TableHead>
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            Zone ID
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Zone
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Zone type
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Restaurant
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Delivery Personnel
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
          <TableHead className="pr-6 text-right text-xs font-medium text-gray-500">
            Action
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <TableLoadingSkeleton />}

        {isError && (
          <TableError colSpan={8} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && zones.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={8}
              className="h-40 text-center text-sm text-gray-500"
            >
              No zones found.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          zones.map((zone) => {
            const isSelected = selected.has(zone.id);
            const isStatusPending = activeStatusId === zone.id && isToggling;
            const restaurantCount =
              (zone as Zone & { restaurantCount?: number }).restaurantCount ??
              0;
            const personnelCount =
              (zone as Zone & { personnelCount?: number }).personnelCount ?? 0;

            return (
              <TableRow
                key={zone.id}
                data-state={isSelected ? "selected" : undefined}
                className="border-b border-gray-50 hover:bg-gray-50/60"
              >
                <TableCell
                  className="pl-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleOne(zone.id)}
                    aria-label={`Select ${zone.zoneName}`}
                  />
                </TableCell>

                <TableCell className="py-3 text-xs text-gray-600">
                  {zone.id.slice(0, 8)}
                </TableCell>

                <TableCell className="py-3 text-sm font-medium text-gray-900 whitespace-nowrap">
                  {zone.zoneName}
                </TableCell>

                <TableCell className="py-3">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold ${
                      ZONE_TYPE_STYLES[zone.zoneType] ??
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {zone.zoneType}
                  </span>
                </TableCell>

                <TableCell className="py-3 text-xs text-gray-600">
                  {restaurantCount}
                </TableCell>

                <TableCell className="py-3 text-xs text-gray-600">
                  {personnelCount}
                </TableCell>

                <TableCell className="py-3">
                  <Switch
                    checked={zone.isActive}
                    disabled={isStatusPending}
                    onCheckedChange={() => onToggleStatus(zone.id)}
                    className="data-checked:bg-green-400"
                    aria-label={`Toggle status for ${zone.zoneName}`}
                  />
                </TableCell>

                <TableCell
                  className="py-3 pr-6 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                      >
                        <MoreVertical className="size-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-fit! pr-3">
                      <DropdownMenuItem
                        className="text-xs font-medium cursor-pointer"
                        onClick={() => onView(zone)}
                      >
                        View
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(zone)}
                        className="text-xs font-medium text-red-600 hover:text-red-600! cursor-pointer"
                      >
                        Delete
                      </DropdownMenuItem>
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
