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

import {
  CampaignStatus,
  CampaignTypeEnum,
  PushNotification,
} from "@/lib/services/campaign.service";
import { formatDate3, formatTime3 } from "@/lib/utils/formatTime";
import TableError from "../vendor/VendorTableError";
import PushNotifTableSkeleton from "./PushNotifTableSkeleton";
import PushNotifModal from "./PushNotifModal";
import ExpandableNameList from "../ExpandableNameList"; // adjust path if needed

interface MenuTableProps {
  pNotifs: PushNotification[];
  isLoading?: boolean;
  selectedId?: string | null;
  isSuccess?: boolean;
  isError?: boolean;
  onRetry: () => void;
  setSelectedId: (v: string | null) => void;
  onAction?: (action: string, id: string) => void;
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

type StatusKey = CampaignStatus | "PROCESSING";

export const campaignStatus: Record<
  StatusKey,
  { title: string; style: string; dot: string }
> = {
  SCHEDULED: {
    title: "Scheduled",
    style: "text-[#B64504] bg-[#FEF3EB]",
    dot: "bg-[#B64504]",
  },
  PROCESSING: {
    title: "Processing",
    style: "text-[#0369A1] bg-[#E0F2FE]",
    dot: "bg-[#0369A1]",
  },
  SENT: {
    title: "Published",
    style: "text-[#328420] bg-[#E6F4EA]",
    dot: "bg-[#1FA84A]",
  },
  FAILED: {
    title: "Cancelled",
    style: "text-[#DF1C41] bg-[#FDECEC]",
    dot: "bg-[#DF1C41]",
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
              aria-label="Select all campaigns"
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
            Recipients
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Delivered
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Sent or scheduled
          </TableHead>
          <TableHead className="text-xs font-medium text-gray-500">
            Created
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading && <PushNotifTableSkeleton />}

        {isError && (
          <TableError colSpan={10} onRetry={onRetry} isRetrying={isLoading} />
        )}

        {isSuccess && pNotifs.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={10}
              className="h-40 text-center text-sm text-gray-500"
            >
              No push notification campaigns yet.
            </TableCell>
          </TableRow>
        )}

        {!isLoading &&
          isSuccess &&
          pNotifs.map((notif) => {
            const isSelected = selected.has(notif.id);
            const statusStyle =
              campaignStatus[notif.status as StatusKey] ??
              campaignStatus.SCHEDULED;

            return (
              <React.Fragment key={notif.id}>
                <TableRow
                  onClick={() => handleSelect(notif.id)}
                  data-state={isSelected ? "selected" : undefined}
                  className="border-b border-gray-50 align-top hover:bg-gray-50/60 cursor-pointer"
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

                  {/* Campaign */}
                  <TableCell className="py-4 align-top">
                    <div className="w-[220px] max-w-[220px]">
                      <p className="line-clamp-2 whitespace-normal break-words text-sm font-medium text-gray-900">
                        {notif.notificationTitle}
                      </p>
                      <p className="mt-0.5 line-clamp-1 whitespace-normal break-words text-xs text-gray-400">
                        {notif.notificationMessage}
                      </p>
                    </div>
                  </TableCell>

                  {/* Type */}
                  <TableCell className="py-4 align-top">
                    <span
                      className={`${
                        campaignType[notif.campaignTpe]?.style ??
                        campaignType.GeneralCampaign.style
                      } inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-[4px] whitespace-normal`}
                    >
                      {campaignType[notif.campaignTpe]?.title ??
                        notif.campaignTpe}
                    </span>
                  </TableCell>

                  {/* Zone — Show more/less */}
                  <TableCell className="py-4 align-top">
                    <div className="w-[120px] max-w-[120px] whitespace-normal break-words text-sm text-gray-700">
                      {notif.zoneName?.length > 0 ? (
                        <ExpandableNameList names={notif.zoneName} variant="flow" />
                      ) : (
                        "No zone"
                      )}
                    </div>
                  </TableCell>

                  {/* Promoting — Show more/less */}
                  <TableCell className="py-4 align-top">
                    <div className="w-[180px] max-w-[180px] whitespace-normal break-words text-sm text-gray-700">
                      {notif.vendorName?.length > 0 ? (
                        <ExpandableNameList names={notif.vendorName} variant="flow" />
                      ) : (
                        "No vendor"
                      )}
                    </div>
                  </TableCell>

                  {/* Status */}
                  <TableCell className="py-4 align-top">
                    <span
                      className={`${statusStyle.style} inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium whitespace-nowrap`}
                    >
                      <span
                        className={`${statusStyle.dot} h-1.5 w-1.5 rounded-full`}
                      />
                      {statusStyle.title}
                    </span>
                  </TableCell>

                  {/* Recipients */}
                  <TableCell className="py-4 text-sm text-center align-top whitespace-nowrap">
                    {notif.recipientCount.toLocaleString()}
                  </TableCell>

                  {/* Delivered */}
                  <TableCell className="py-4 text-sm text-center align-top whitespace-nowrap">
                    {notif.status === "SENT" ? (
                      <span className="font-medium text-[#328420]">
                        {notif.successCount.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>

                  {/* Sent or scheduled */}
                  <TableCell className="py-4 align-top">
                    <p className="line-clamp-2 whitespace-normal text-sm font-medium text-gray-400 w-[140px] max-w-[140px]">
                      {notif.scheduleAt || notif.sentAt
                        ? `${formatDate3(
                            notif.scheduleAt || notif.sentAt || "",
                          )}, ${formatTime3(
                            notif.scheduleAt || notif.sentAt || "",
                          )}`
                        : "—"}
                    </p>
                  </TableCell>

                  {/* Created */}
                  <TableCell className="py-4 align-top">
                    <p className="line-clamp-2 whitespace-normal text-sm font-medium text-gray-400 w-[110px] max-w-[110px]">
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
