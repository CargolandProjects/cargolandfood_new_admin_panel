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
  PushNotification,
} from "@/lib/services/campaign.service";
import { formatDate3, formatTime2, formatTime3 } from "@/lib/utils/formatTime";
import TableError from "../vendor/VendorTableError";
import PushNotifTableSkeleton from "./PushNotifTableSkeleton";
import PushNotifModal from "./PushNotifModal";

interface MenuTableProps {
  pNotifs: PushNotification[];
  isLoading?: boolean;
  selectedId?: string | null;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry: () => void;
  setSelectedId: (v: string | null) => void;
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
  FAILED: {
    title: "Failed",
    style: "text-red-600 bg-red-50",
    dot: "bg-red-500",
  },
};

export default function PushNotificationsTable({
  pNotifs,
  isLoading,
  selectedId,
  isSuccess,
  isError,
  onRetry,
  setSelectedId,
}: MenuTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allSelected = pNotifs.length > 0 && selected.size === pNotifs.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(pNotifs.map((i) => i.id)));
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSelect = (id: string) => {
    setSelectedId(id === selectedId ? null : id);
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
            Campaign
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Type
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Zone
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Promoting
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Status
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Recepients
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Sent or scheduled
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Created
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

        {isSuccess && pNotifs.length === 0 && (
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
          pNotifs.map((notif) => {
            const isSelected = selected.has(notif.id);

            return (
              <React.Fragment key={notif.id}>
                <TableRow
                  onClick={() => handleSelect(notif.id)}
                  data-state={isSelected ? "selected" : undefined}
                  className={` border-b border-gray-50 align-top hover:bg-gray-50/60 cursor-pointer`}
                >
                  <TableCell
                    className="pl-6 pt-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(notif.id)}
                      aria-label={`Select ${notif.campaignName}`}
                    />
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="min-w-0 leading-tight">
                      <p className="line-clamp-2 whitespace-normal text-sm font-medium text-gray-900 min-w-[200px] max-w-[220px]">
                        {notif.notificationTitle}
                      </p>
                      <p className="mt-0.5 line-clamp-2 whitespace-normal text-xs text-gray-400 line-clamp-1 min-w-[200px] max-w-[220px]">
                        {notif.notificationMessage}
                      </p>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <span
                      className={`${campaignType[notif.campaignTpe]?.style} inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-[4px]`}
                    >
                      {campaignType[notif.campaignTpe].title}
                    </span>
                  </TableCell>

                  <TableCell className="py-4 text-sm">
                    {notif.zoneName}
                  </TableCell>

                  {/* if ever line-clamp doesn't work, add whitespace-normal, it likely inhenrited no-wrap from the parent*/}
                  <TableCell className="max-w-55 py-4 text-center">
                    {notif.vendorName?.length > 0 ? (
                      <div className="pl-5 flex flex-wrap">
                        {notif.vendorName.map((name, idx) => (
                          <p key={idx} className="flex">
                            {name}
                            {idx < notif.vendorName.length - 1 && (
                              <span className="mr-1"> ,</span>
                            )}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <span>-</span>
                    )}

                    {/* {notif.campaignTpe === "VendorMenuPromotion" && (
                      <div>
                        <p className="">{notif.vendorName[0] ?? ""}</p>
                        <p className="">{notif.me}</p>
                      </div>
                    )} */}
                  </TableCell>

                  {/* status */}
                  <TableCell className="py-4">
                    <span
                      className={`${campaignStatus[notif.status]?.style} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium`}
                    >
                      <span
                        className={`${campaignStatus[notif.status]?.dot} h-1.5 w-1.5 rounded-full`}
                      />
                      {campaignStatus[notif.status]?.title}
                    </span>
                  </TableCell>

                  <TableCell className="py-4 text-sm text-center">
                    {notif.recipientCount}
                  </TableCell>

                  <TableCell className="py-4">
                    <p className="line-clamp-2 text-sm whitespace-normal truncate font-medium text-gray-400">
                      {formatDate3((notif.scheduleAt || notif.sentAt) ?? "")},{" "}
                      {formatTime3((notif.scheduleAt || notif.sentAt) ?? "")}
                    </p>
                  </TableCell>

                  <TableCell className="py-4">
                    <p className="line-clamp-3 text-sm whitespace-normal truncate font-medium text-gray-400 min-w-20">
                      {formatDate3(notif.createdAt ?? "")}
                    </p>
                  </TableCell>
                </TableRow>

                <PushNotifModal
                  open={selectedId === notif.id}
                  onOpenChange={handleSelect}
                  notif={notif}
                />
              </React.Fragment>
            );
          })}
      </TableBody>
    </Table>
  );
}
