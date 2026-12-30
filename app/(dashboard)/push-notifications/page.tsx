"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import StatCard from "@/components/dashboard/StatCard";
import MenuTabs, { MenuTab } from "@/components/vendor/menu/MenuTabs";
import { Button } from "@/components/ui/button";
import { Download, Search } from "lucide-react";
import Pagination from "@/components/vendor/Pagination";
import PushNotifications from "@/components/push notifications/PushNotifications";
import {
  useAllPushNotifs,
  useCampaignStats,
} from "@/lib/hooks/queries/useCampaign";
import PushNotificationsTable, {
  campaignStatus,
  campaignType,
} from "@/components/push notifications/PushNotificationsTable";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { exportToExcel, type ExportColumn } from "@/lib/utils/exportExcel";
import type {
  NotificationStatus,
  PushNotification,
} from "@/lib/services/campaign.service";

const tabs = [{ id: "campaigns", label: "Campaigns" }] as const;

type Tab = (typeof tabs)[number];
type TabId = Tab["id"]; // "campaigns"

type CampaignTab = "all" | "SENT" | "SCHEDULED" | "FAILED";

const CAMPAIGN_TABS: {
  id: CampaignTab;
  name: string;
  status?: NotificationStatus;
}[] = [
  { id: "all", name: "All", status: undefined },
  { id: "SENT", name: "Published", status: "SENT" },
  { id: "SCHEDULED", name: "Scheduled", status: "SCHEDULED" },
  { id: "FAILED", name: "Cancelled", status: "FAILED" },
];

const EXPORT_COLUMNS: ExportColumn<PushNotification>[] = [
  { header: "Campaign Title", accessor: (n) => n.notificationTitle },
  { header: "Message", accessor: (n) => n.notificationMessage },
  {
    header: "Type",
    accessor: (n) => campaignType[n.campaignTpe]?.title ?? n.campaignTpe,
  },
  { header: "Zone", accessor: (n) => n.zoneName?.join(", ") ?? "" },
  { header: "Promoting", accessor: (n) => n.vendorName?.join(", ") ?? "" },
  {
    header: "Status",
    accessor: (n) =>
      campaignStatus[n.status as keyof typeof campaignStatus]?.title ??
      n.status,
  },
  { header: "Recipients", accessor: (n) => n.recipientCount },
  {
    header: "Delivered",
    accessor: (n) => (n.status === "SENT" ? n.successCount : ""),
  },
  {
    header: "Sent or scheduled",
    accessor: (n) => n.scheduleAt || n.sentAt || "",
  },
  { header: "Created", accessor: (n) => n.createdAt },
];

export default function PushNotificationsPage() {
  const [activeView, setActiveView] = useState<TabId>("campaigns");
  const [activeTab, setActiveTab] = useState<CampaignTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);

  const debouncedSearch = useDebounce(searchQuery);

  const { data: stats, isLoading: isStatsLoading } = useCampaignStats();

  const activeStatus = CAMPAIGN_TABS.find((t) => t.id === activeTab)?.status;

  const { data, isLoading, isError, isSuccess, refetch, isFetching } =
    useAllPushNotifs({
      page: currentPage,
      limit: 10,
      status: activeStatus,
      search: debouncedSearch || undefined,
    });

  // Cancelled count isn't in /campaign-stats — fetch one row to read pagination.total
  const { data: cancelledData } = useAllPushNotifs({
    page: 1,
    limit: 1,
    status: "FAILED",
  });

  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const pushNotifs = data?.data ?? [];

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, debouncedSearch]);

const tabCounts: Record<CampaignTab, number | undefined> = {
  all: stats?.totalCampaigns,
  SENT: stats?.totalPublished,
  SCHEDULED: stats?.totalScheduled,
  FAILED: cancelledData?.pagination?.total,
};

const dynamicMenuTabs: MenuTab[] = CAMPAIGN_TABS.map((t) => ({
  id: t.id,
  name: t.name,
  count: tabCounts[t.id],
}));

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    exportToExcel({
      data: pushNotifs,
      columns: EXPORT_COLUMNS,
      filename: `campaigns-${activeTab.toLowerCase()}`,
      sheetName: "Campaigns",
    });
  };

  return (
    <div>
      {/* Top-level tab bar — array kept so new views are a one-liner */}
      <div className="flex w-full border-b border-gray-200">
        <div role="tablist" aria-label="Page sections" className="flex gap-8">
          {tabs.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveView(tab.id)}
                className={`relative pb-3 text-lg font-medium transition-colors ${
                  isActive
                    ? "text-orange-500"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="active-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-orange-500"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeView === "campaigns" && (
        <div className="mt-5.5">
          {/* Stat cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <StatCard
              title="Total Campaigns"
              loading={isStatsLoading}
              value={String(stats?.totalCampaigns ?? 0)}
              color="text-green-500"
            />
            <StatCard
              title="Published"
              loading={isStatsLoading}
              value={String(stats?.totalPublished ?? 0)}
              color="text-green-500"
            />
            <StatCard
              title="Scheduled"
              loading={isStatsLoading}
              value={String(stats?.totalScheduled ?? 0)}
              color="text-green-500"
            />
            <StatCard
              title="General campaigns"
              loading={isStatsLoading}
              value={String(stats?.totalGeneralCampaigns ?? 0)}
              color="text-green-500"
            />
            <StatCard
              title="Vendor & menu promotions"
              loading={isStatsLoading}
              value={String(stats?.totalVendorMenuPromotions ?? 0)}
              color="text-green-500"
            />
          </div>

          <div className="mt-10 mb-4 flex justify-between gap-4">
            <MenuTabs
              tabs={dynamicMenuTabs}
              onChange={(tabId) => setActiveTab(tabId as CampaignTab)}
              activeTab={activeTab}
            />

            <Button
              onClick={() => setOpen(true)}
              className="p-2.5 h-auto text-base font-medium leading-5 rounded-md bg-primary"
            >
              Create Push Notification
            </Button>
          </div>

          {/* Toolbar */}
          <div ref={tableRef} className="border rounded-[16px] scroll-mt-4">
            <div className="p-4 flex gap-2 max-md:flex-col justify-between md:items-center">
              <div className="relative w-full md:max-w-91">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/60" />
                <input
                  type="text"
                  placeholder="Search campaigns..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-black/20 rounded-full text-[13px] text-black placeholder:text-black/40 focus:outline-none focus:border-black/40"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={handleExport}
                  className="p-2 text-[10px] font-medium gap-1.5 border border-gray-100"
                >
                  <Download className="size-4" />
                  Export
                </Button>
              </div>
            </div>

            {/* Table */}
            <div
              className={
                isFetching && !isLoading ? "opacity-60 transition-opacity" : ""
              }
            >
              <div className="overflow-x-auto">
                <PushNotificationsTable
                  pNotifs={pushNotifs}
                  isLoading={isLoading}
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  isSuccess={isSuccess}
                  isError={isError}
                  onRetry={refetch}
                />
              </div>

              {isSuccess && totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    isFetching={isFetching}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <PushNotifications open={open} onOpenChange={setOpen} />
    </div>
  );
}
