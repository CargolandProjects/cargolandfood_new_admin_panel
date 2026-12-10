"use client";

import React, { useState } from "react";
import { MoreVertical, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { MenuAction } from "../vendor/menu/VendorMenuPageContent";
import {
  CampaignStatus,
  CampaignTypeEnum,
} from "@/lib/services/campaign.service";
import { formatDate3, formatTime2, formatTime3 } from "@/lib/utils/formatTime";
import TableError from "../vendor/VendorTableError";
import PushNotifTableSkeleton from "@/components/push notifications/PushNotifTableSkeleton";
import { getVendorColor, statusStyles } from "@/lib/utils";
import { OrdersGenerated } from "@/lib/services/transaction.service";
// import PushNotifModal from "./PushNotifModal";

interface MenuTableProps {
  data: OrdersGenerated[];
  isLoading?: boolean;
  //   selectedId?: string | null;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  //   setSelectedId?: (v: string | null) => void;
  onAction?: (action: MenuAction, id: string) => void;
}
export const campaignType: Record<
  CampaignTypeEnum,
  { title: string; style: string }
> = {
  GeneralCampaign: { title: "General", style: "text-[#B64504] bg-[#FEF3EB]" },
  VendorMenuPromotion: {
    title: "Vendor & Menu",
    style: "text-[#328420] bg-[#E6F4EA]",
  },
};

export const campaignStatus: Record<
  CampaignStatus,
  { title: string; style: string; dot: string }
> = {
  SCHEDULED: {
    title: "Schedued",
    style: "text-[#B64504] bg-[#FEF3EB]",
    dot: "bg-[#B64504]",
  },
  SENT: {
    title: "Published",
    style: "text-[#328420] bg-[#E6F4EA]",
    dot: "bg-[#1FA84A]",
  },
};

export default function OrdersGeneratedTable({
  data,
  isLoading,
  isSuccess,
  isError,
  onRetry,
}: MenuTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = data.length > 0 && selected.size === data.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(
      allSelected ? new Set() : new Set(data.map((i) => i.orderNumber)),
    );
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
              aria-label="Select all menu items"
            />
          </TableHead>
          <TableHead className="py-3 text-xs font-medium text-gray-500">
            ID
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Vendor
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Customer
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Items
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Order Values
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Date and Time
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
          {/* <TableHead className="w-12 pr-6 text-right text-xs font-medium text-gray-500">
            Actions
          </TableHead> */}
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <PushNotifTableSkeleton />}

        {isError && (
          <TableError colSpan={9} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && data.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={8}
              className="h-40 text-center text-sm text-gray-500"
            >
              No push notifications campaigns yet.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          data.map((order) => {
            const isSelected = selected.has(order.orderNumber);

            return (
              <React.Fragment key={order.orderNumber}>
                <TableRow
                  data-state={isSelected ? "selected" : undefined}
                  className={` border-b border-gray-50 align-top hover:bg-gray-50/60 cursor-pointer`}
                >
                  <TableCell
                    className="pl-6 pt-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(order.orderNumber)}
                      aria-label={`Select ${order.orderNumber}`}
                    />
                  </TableCell>
                  <TableCell className="py-4 text-sm">
                    {order.orderNumber}
                  </TableCell>

                  <TableCell className="py-4">
                    <span
                      className={`${getVendorColor(order.vendorName)} inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-[4px]`}
                    >
                      {order.vendorName}
                    </span>
                  </TableCell>

                  <TableCell className="py-4 text-sm">
                    {order.customerName}
                  </TableCell>
                  <TableCell className="py-4 text-sm text-center">
                    {order.totalItems}
                  </TableCell>
                  <TableCell className="py-4 text-sm">
                    {order.totalOrderValue}
                  </TableCell>
                  <TableCell className="py-4">
                    <p className="line-clamp-2 text-sm whitespace-normal truncate font-medium text-gray-400">
                      {formatDate3(order.createdAt ?? "")},{" "}
                      {formatTime3(order.createdAt ?? "")}
                    </p>
                  </TableCell>
                  {/* status */}
                  <TableCell className="py-4">
                    <span
                      className={`${statusStyles[order.status]?.containerStyles} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium`}
                    >
                      <span
                        className={`${statusStyles[order.status]?.bgcolor} h-1.5 w-1.5 rounded-full`}
                      />
                      {order.status}
                    </span>
                  </TableCell>
                </TableRow>

                {/* <PushNotifModal
                  open={selectedId === notif.id}
                  onOpenChange={handleSelect}
                  notif={notif}
                /> */}
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}
